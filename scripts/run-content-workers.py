#!/usr/bin/env python3
"""Coordinate isolated batch runners with a single writer for the main schedule."""
import argparse
import copy
import fcntl
import importlib.util
from pathlib import Path
import signal
import shutil
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('runner', ROOT / 'scripts/run-content-batches.py')
runner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)


def coordinate(args, schedule_path, schedule, batches):
    active, results = [], []
    queue = iter(batches)
    exhausted = False
    stop = False

    def merge(job):
        shard = runner.load(job['schedule'])
        batch = next(b for b in shard['batches'] if b['batch_id'] == job['id'])
        code = job['process'].poll()
        if code is not None and code != 0 and batch['state'] in runner.ACTIVE | {'pending'}:
            message = f'Worker exited with status {code} before recording its final state'
            batch.update(state='blocked', last_error=message, finished_at=runner.now())
            for term in shard['terms']:
                if term['page_id'] in batch['page_ids']:
                    term.update(state='blocked', updated_at=runner.now(), blockers=[message])
        current = next(b for b in schedule['batches'] if b['batch_id'] == job['id'])
        terms = {t['page_id']: t for t in shard['terms'] if t['page_id'] in batch['page_ids']}
        changed = current != batch
        current.clear()
        current.update(batch)
        for term in schedule['terms']:
            replacement = terms.get(term['page_id'])
            if replacement is not None:
                changed = changed or term != replacement
                term.clear()
                term.update(replacement)
        if changed:
            runner.persist(schedule_path, schedule)

    with tempfile.TemporaryDirectory(prefix='iran-content-workers-') as temporary:
        directory = Path(temporary)
        try:
            while active or not exhausted:
                while not stop and not exhausted and len(active) < args.workers:
                    batch = next(queue, None)
                    if batch is None:
                        exhausted = True
                        break
                    shard = directory / (batch['batch_id'] + '.json')
                    snapshot = copy.deepcopy(schedule)
                    runner.save(shard, snapshot)
                    log_path = directory / (batch['batch_id'] + '.log')
                    log = log_path.open('w')
                    command = [sys.executable, str(ROOT / 'scripts/run-content-batches.py'),
                               '--batch', batch['batch_id'], '--retry', '--schedule', str(shard),
                               '--output-dir', str(args.output_dir), '--codex', args.codex,
                               '--prompt', str(args.prompt), '--max-retries', str(args.max_retries),
                               '--retry-delay', str(args.retry_delay), '--retry-max-delay', str(args.retry_max_delay),
                               '--timeout', str(args.timeout)]
                    if args.model:
                        command += ['--model', args.model]
                    try:
                        process = subprocess.Popen(command, stdout=log, stderr=subprocess.STDOUT, start_new_session=True)
                    finally:
                        log.close()
                    active.append({'id': batch['batch_id'], 'schedule': shard, 'process': process,
                                   'log': log_path, 'mtime': None})
                    print(f"Started {batch['batch_id']} (worker PID {process.pid})", flush=True)
                for job in active[:]:
                    modified = job['schedule'].stat().st_mtime_ns
                    code = job['process'].poll()
                    if modified != job['mtime'] or code is not None:
                        merge(job)
                        job['mtime'] = modified
                    if code is not None:
                        active.remove(job)
                        results.append(code)
                        batch = next(b for b in schedule['batches'] if b['batch_id'] == job['id'])
                        print(f"Finished {job['id']}: {batch['state']} (exit {code})", flush=True)
                        if code:
                            print(job['log'].read_text(), file=sys.stderr, flush=True)
                        if code in (2, 130) or (code and args.fail_fast):
                            stop = True
                            exhausted = True
                            print('Queue stopped; waiting for already active batches only.', flush=True)
                if active or not exhausted:
                    time.sleep(1)
        except BaseException:
            for job in active:
                if job['process'].poll() is None:
                    job['process'].terminate()
            for job in active:
                try:
                    job['process'].wait(timeout=12)
                except subprocess.TimeoutExpired:
                    job['process'].kill()
                    job['process'].wait()
                merge(job)
            raise
    return 2 if 2 in results else 130 if 130 in results else 1 if any(results) else 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--workers', type=int, default=3)
    parser.add_argument('--limit', type=int)
    parser.add_argument('--include-needs-research', action='store_true')
    parser.add_argument('--schedule', type=Path, default=ROOT / 'schedule-terms.json')
    parser.add_argument('--output-dir', type=Path, default=ROOT / 'content/batches')
    parser.add_argument('--prompt', type=Path, default=ROOT / 'docs/content-generation-prompt.md')
    parser.add_argument('--codex', default='codex')
    parser.add_argument('--model')
    parser.add_argument('--max-retries', type=int, default=1)
    parser.add_argument('--retry-delay', type=float, default=5)
    parser.add_argument('--retry-max-delay', type=float, default=30)
    parser.add_argument('--timeout', type=float, default=900)
    parser.add_argument('--fail-fast', action='store_true')
    args = parser.parse_args()
    if shutil.which(args.codex) is None:
        parser.error(f'Codex executable not found: {args.codex}')
    if not 1 <= args.workers <= 3 or (args.limit is not None and args.limit < 1):
        parser.error('Use 1–3 workers and a positive limit')
    if args.max_retries < 0 or not all(runner.math.isfinite(v) and v >= 0 for v in (args.retry_delay, args.retry_max_delay, args.timeout)) or args.timeout == 0:
        parser.error('Retries and delays must be nonnegative and timeout positive; all must be finite')
    schedule_path = args.schedule.resolve()
    args.prompt = args.prompt.resolve()
    args.output_dir = args.output_dir.resolve()
    try:
        with Path(str(schedule_path) + '.lock').open('a') as lock:
            try:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError:
                raise ValueError('Another runner holds the schedule lock')
            schedule = runner.load(schedule_path)
            runner.manifest(schedule)
            eligible = {'pending', 'blocked'} | runner.ACTIVE
            if args.include_needs_research:
                eligible.add('needs_research')
            by_id = {t['page_id']: t for t in schedule['terms']}
            batches = [b for b in sorted(schedule['batches'], key=lambda b: b['order'])
                       if b['state'] in eligible and not any(by_id[pid]['state'] == 'complete' for pid in b['page_ids'])]
            if args.limit:
                batches = batches[:args.limit]
            print(f'Selected {len(batches)} batches; at most {args.workers} concurrent workers.', flush=True)
            return coordinate(args, schedule_path, schedule, batches)
    except KeyboardInterrupt:
        print('Interrupted; active worker states have been saved.', file=sys.stderr)
        return 130
    except (OSError, ValueError, KeyError, TypeError) as exc:
        print(f'Error: {exc}', file=sys.stderr)
        return 1


if __name__ == '__main__':
    def interrupted(signum, frame):
        raise KeyboardInterrupt(f'Received signal {signum}')
    signal.signal(signal.SIGTERM, interrupted)
    sys.exit(main())
