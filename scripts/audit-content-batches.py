#!/usr/bin/env python3
"""Read-only coverage audit using the same validation gate as the batch runner."""
import argparse
from collections import Counter
from datetime import datetime, timedelta, timezone
import fcntl
import importlib.util
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('content_runner', ROOT / 'scripts/run-content-batches.py')
runner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)


def audit(root=ROOT):
    schedule = runner.load(root / 'schedule-terms.json')
    rows = runner.manifest(schedule)
    pages, invalid, duplicates = {}, [], []
    for file in sorted((root / 'content').rglob('pages.json')):
        relative = str(file.relative_to(root))
        try:
            candidates = runner.load(file)
            runner.validate(candidates, {'page_ids': [p['page_id'] for p in candidates]}, rows, schedule['as_of_date'])
            for page in candidates:
                pid = page['page_id']
                previous = pages.get(pid)
                if previous is not None:
                    duplicates.append({'page_id': pid, 'file': relative})
                if previous is None or (
                    datetime.fromisoformat(page['updated_at'].replace('Z', '+00:00')) >
                    datetime.fromisoformat(previous['page']['updated_at'].replace('Z', '+00:00'))
                ):
                    pages[pid] = {'page': page, 'file': relative}
        except (OSError, ValueError, KeyError, TypeError) as exc:
            invalid.append({'file': relative, 'error': str(exc)})
    missing, mismatches, stale = [], [], []
    for term in schedule['terms']:
        pid = term['page_id']
        if pid not in pages:
            missing.append({k: term[k] for k in ('page_id', 'name', 'page_path', 'batch_id', 'state')})
            continue
        selected = pages[pid]['page']
        if term['state'] not in (selected['editorial_status'], 'complete'):
            mismatches.append({'page_id': pid, 'schedule_state': term['state'], 'content_state': selected['editorial_status']})
        recorded = term.get('output_file')
        if recorded and not (root / recorded).exists():
            stale.append({'page_id': pid, 'recorded': recorded, 'actual': pages[pid]['file']})
    stale_active = []
    cutoff = datetime.now(timezone.utc) - timedelta(hours=24)
    for batch in schedule['batches']:
        if batch['state'] in runner.ACTIVE:
            updated = batch.get('updated_at', batch.get('started_at'))
            try:
                parsed = datetime.fromisoformat(updated.replace('Z', '+00:00'))
            except (AttributeError, ValueError):
                continue
            if parsed.tzinfo is not None and parsed < cutoff:
                stale_active.append({'batch_id': batch['batch_id'], 'updated_at': updated})
    return {
        'total_pages': len(rows), 'valid_content_pages': len(pages),
        'content_states': dict(Counter(v['page']['editorial_status'] for v in pages.values())),
        'batch_states': dict(Counter(b['state'] for b in schedule['batches'])),
        'missing_count': len(missing), 'missing_pages': missing,
        'invalid_files': invalid, 'duplicate_pages': duplicates,
        'state_mismatches': mismatches, 'stale_output_paths': stale,
        'stale_active_records': stale_active,
        'coverage_complete': not missing and not invalid and not mismatches,
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--json', action='store_true', help='Print the complete machine-readable report')
    parser.add_argument('--require-complete', action='store_true', help='Exit nonzero for missing or invalid content')
    parser.add_argument('--repair-paths', action='store_true', help='Repair moved output paths under the schedule lock')
    args = parser.parse_args()
    report = audit()
    if args.repair_paths:
        with (ROOT / 'schedule-terms.json.lock').open('a') as lock:
            try:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError:
                parser.exit(1, 'Runner is active; stop or finish it before repairing paths.\n')
            report = audit()
            schedule = runner.load(ROOT / 'schedule-terms.json')
            replacements = {v['page_id']: v['actual'] for v in report['stale_output_paths']}
            for term in schedule['terms']:
                if term['page_id'] in replacements:
                    term['output_file'] = replacements[term['page_id']]
            by_id = {t['page_id']: t for t in schedule['terms']}
            for batch in schedule['batches']:
                files = {by_id[pid].get('output_file') for pid in batch['page_ids']}
                if len(files) == 1 and None not in files:
                    batch['output_file'] = files.pop()
            if replacements:
                runner.persist(ROOT / 'schedule-terms.json', schedule)
            report = audit()
    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        for key in ('total_pages', 'valid_content_pages', 'missing_count', 'content_states', 'batch_states', 'coverage_complete'):
            print(f'{key}: {report[key]}')
        for key in ('invalid_files', 'duplicate_pages', 'state_mismatches', 'stale_output_paths', 'stale_active_records'):
            print(f'{key}: {len(report[key])}')
    sys.exit(1 if args.require_complete and not report['coverage_complete'] else 0)
