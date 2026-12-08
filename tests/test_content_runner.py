"""Exercise the real runner with a fake CLI, without paid/live model calls."""
import copy
import fcntl
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import unittest

ROOT = Path(__file__).resolve().parents[1]
RUNNER = ROOT / 'scripts/run-content-batches.py'


class RunnerTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        schedule = json.loads((ROOT / 'schedule-terms.json').read_text())
        schedule['batches'] = schedule['batches'][:1]
        schedule['terms'] = schedule['terms'][:3]
        schedule['batches'][0].update(state='pending', output_file=None, attempt_history=[])
        schedule['summary']={k: 0 for k in schedule['state_definitions']}
        schedule['summary']['pending']=3
        for term in schedule['terms']:
            term.update(state='pending', started_at=None, completed_at=None, output_file=None, blockers=[])
        ids = {t['page_id'] for t in schedule['terms']}
        for t in schedule['terms']:
            t['children_ids'] = [i for i in t['children_ids'] if i in ids]
        self.schedule = self.root / 'schedule.json'
        self.schedule.write_text(json.dumps(schedule))
        self.payload = self.root / 'payload.json'
        pages = []
        for term in schedule['terms']:
            p = dict(schema_version='1.0', **{k: term[k] for k in ('page_id', 'page_path', 'name', 'level', 'parent_path')},
                     entity_type='category', address=None, phone=None, email=None, website=None, logo=None,
                     contact_source_ids=[], description='Test fixture.', tags=['test'], status=None,
                     editorial_status='ready_for_review', as_of_date=schedule['as_of_date'],
                     created_at='2026-10-26T12:00:00Z', updated_at='2026-10-26T12:00:00Z',
                     seo={'title':term['name'], 'description':'Fixture'},
                     content=[{'id':'overview','type':'text','content':'Fixture [s1].','source_ids':['s1']}],
                     datasets=[], sources=[{'id':'s1','title':'Fixture','publisher':'Fixture','url':'https://example.org/source',
                     'language':'en','publication_date':None,'access_date':'2026-10-26','source_type':'test','locator':None}],
                     related_pages=[], research_notes={'limitations':[],'unverified_items':[],'data_gaps':[],'coverage_period':None})
            pages.append(p)
        self.pages = pages
        self.payload.write_text(json.dumps(pages))
        self.fake = self.root / 'codex-fake'
        self.fake.write_text('#!' + sys.executable + '''
import os, sys, time, json, re
from pathlib import Path
prompt = sys.stdin.read()
time.sleep(float(os.environ.get('FIXTURE_DELAY', '0')))
assert 'batch_page_ids' in prompt
assert '--sandbox' in sys.argv and 'read-only' in sys.argv
payload = Path(os.environ['FIXTURE_PAYLOAD'])
count_file = payload.with_suffix('.count')
if os.environ.get('FIXTURE_COUNT_PER_OUTPUT'):
    count_file = Path(sys.argv[sys.argv.index('-o')+1]).with_suffix('.count')
count = int(count_file.read_text()) + 1 if count_file.exists() else 1
count_file.write_text(str(count))
value = payload.read_text()
if count <= int(os.environ.get('FIXTURE_FAIL_FIRST', '0')):
    value = '[]'
else:
    parsed = json.loads(value)
    ids = json.loads(re.search(r'"batch_page_ids": (\[.*?\])', prompt).group(1))
    value = json.dumps([p for p in parsed if p['page_id'] in ids])
Path(sys.argv[sys.argv.index('-o')+1]).write_text(value)
if os.environ.get('FIXTURE_BACKEND_ERROR'):
    print('ERROR: ' + os.environ['FIXTURE_BACKEND_ERROR'], file=sys.stderr)
    sys.exit(1)
sys.exit(int(os.environ.get('FIXTURE_EXIT', '0')))
''')
        self.fake.chmod(0o755)

    def run_cli(self, *args, exit_code='0', delay='0', fail_first='0'):
        return subprocess.run([sys.executable,str(RUNNER),'--schedule',str(self.schedule),
            '--max-retries','0','--retry-delay','0','--output-dir',str(self.root / 'output'),'--codex',str(self.fake),*args],
            env={**os.environ,'FIXTURE_PAYLOAD':str(self.payload),'FIXTURE_EXIT':exit_code,'FIXTURE_DELAY':delay,'FIXTURE_FAIL_FIRST':fail_first}, capture_output=True,text=True)

    def state(self):
        return json.loads(self.schedule.read_text())

    def test_success_and_no_automatic_completion(self):
        result = self.run_cli()
        self.assertEqual(result.returncode,0,result.stderr)
        state = self.state()
        self.assertEqual(state['batches'][0]['state'],'ready_for_review')
        self.assertEqual(state['summary']['ready_for_review'],3)
        self.assertTrue(Path(state['batches'][0]['output_file']).exists())
        self.assertTrue(all(t['completed_at'] is None for t in state['terms']))
        self.assertNotEqual(self.run_cli('--batch','batch-0001').returncode,0)

    def test_dry_run_no_mutation(self):
        before = self.schedule.read_bytes()
        self.assertEqual(self.run_cli('--dry-run').returncode,0)
        self.assertEqual(self.schedule.read_bytes(),before)
        self.assertFalse((self.root / 'output').exists())
        self.assertFalse(Path(str(self.schedule)+'.lock').exists())

    def test_invalid_output_and_retry(self):
        self.payload.write_text('[]')
        self.assertEqual(self.run_cli().returncode,1)
        self.assertEqual(self.state()['summary']['blocked'],3)
        self.payload.write_text(json.dumps(self.pages))
        self.assertEqual(self.run_cli('--batch','batch-0001','--retry').returncode,0)
        self.assertEqual(self.state()['summary']['ready_for_review'],3)

    def test_cli_failure(self):
        self.assertEqual(self.run_cli(exit_code='9').returncode,1)
        self.assertIn('status 9',self.state()['batches'][0]['last_error'])

    def test_partial_research(self):
        self.pages[0]['editorial_status']='needs_research'
        self.pages[0]['research_notes']['unverified_items']=['Need evidence']
        self.payload.write_text(json.dumps(self.pages))
        self.assertEqual(self.run_cli().returncode,0)
        state=self.state()
        self.assertEqual(state['batches'][0]['state'],'needs_research')
        self.assertEqual(state['summary']['needs_research'],1)
        self.assertEqual(state['summary']['ready_for_review'],2)

    def test_timeout_blocks_batch(self):
        result=self.run_cli('--timeout','0.05',delay='5')
        self.assertEqual(result.returncode,1)
        self.assertIn('TimeoutExpired',self.state()['batches'][0]['last_error'])

    def test_schedule_lock(self):
        with Path(str(self.schedule)+'.lock').open('a') as lock:
            fcntl.flock(lock,fcntl.LOCK_EX | fcntl.LOCK_NB)
            result=self.run_cli()
        self.assertEqual(result.returncode,1)
        self.assertIn('Another runner',result.stderr)
        self.assertEqual(self.state()['batches'][0]['state'],'pending')

    def test_automatic_recovery(self):
        result=self.run_cli('--max-retries','2',fail_first='1')
        self.assertEqual(result.returncode,0,result.stderr)
        batch=self.state()['batches'][0]
        self.assertEqual(batch['state'],'ready_for_review')
        self.assertEqual(batch['retry_count'],1)
        self.assertEqual(len(batch['attempt_history']),2)
        retry_prompt=Path(batch['last_attempt'],'prompt.md').read_text()
        self.assertIn('previous attempt failed',retry_prompt)
        self.assertIsNone(batch['next_retry_at'])

    def test_retry_exhaustion(self):
        result=self.run_cli('--max-retries','2',fail_first='10')
        self.assertEqual(result.returncode,1)
        batch=self.state()['batches'][0]
        self.assertEqual(batch['state'],'blocked')
        self.assertEqual(len(batch['attempt_history']),3)
        self.assertIsNone(batch['next_retry_at'])

    def test_all_recovers_interrupted_state(self):
        state=self.state()
        state['batches'][0]['state']='researching'
        for term in state['terms']:
            term['state']='researching'
        self.schedule.write_text(json.dumps(state))
        result=self.run_cli('--all')
        self.assertEqual(result.returncode,0,result.stderr)
        self.assertEqual(self.state()['batches'][0]['state'],'ready_for_review')

    def test_continue_after_failed_batch(self):
        state=self.state()
        first=state['batches'][0]
        second=copy.deepcopy(first)
        first['page_ids']=first['page_ids'][:1]
        second.update(batch_id='batch-0002',order=2,page_ids=second['page_ids'][1:])
        state['batches'].append(second)
        self.schedule.write_text(json.dumps(state))
        result=self.run_cli('--all',fail_first='1')
        self.assertEqual(result.returncode,1,result.stderr)
        batches=self.state()['batches']
        self.assertEqual(batches[0]['state'],'blocked')
        self.assertEqual(batches[1]['state'],'ready_for_review')

    def test_fail_fast(self):
        state=self.state()
        second=copy.deepcopy(state['batches'][0])
        second.update(batch_id='batch-0002',order=2,page_ids=second['page_ids'][1:])
        state['batches'][0]['page_ids']=state['batches'][0]['page_ids'][:1]
        state['batches'].append(second)
        self.schedule.write_text(json.dumps(state))
        result=self.run_cli('--all','--fail-fast',fail_first='1')
        self.assertEqual(result.returncode,1)
        self.assertEqual(self.state()['batches'][1]['state'],'pending')

    def test_reference_rejection(self):
        pages=copy.deepcopy(self.pages)
        pages[0]['content'][0]['source_ids']=['unknown']
        self.payload.write_text(json.dumps(pages))
        self.assertEqual(self.run_cli().returncode,1)
        self.assertIn('unresolved source',self.state()['batches'][0]['last_error'])

    def test_usage_limit_stops_queue_without_retries(self):
        state = self.state()
        second = copy.deepcopy(state['batches'][0])
        second.update(batch_id='batch-0002', order=2, page_ids=second['page_ids'][1:])
        state['batches'][0]['page_ids'] = state['batches'][0]['page_ids'][:1]
        state['batches'].append(second)
        self.schedule.write_text(json.dumps(state))
        from unittest.mock import patch
        with patch.dict(os.environ, {'FIXTURE_BACKEND_ERROR': 'You’ve hit your usage limit.'}):
            result = self.run_cli('--all', '--max-retries', '3')
        self.assertEqual(result.returncode, 2, result.stderr)
        batches = self.state()['batches']
        self.assertEqual(batches[0]['state'], 'blocked')
        self.assertEqual(len(batches[0]['attempt_history']), 1)
        self.assertEqual(batches[1]['state'], 'pending')
        self.assertIn('Backend unavailable', result.stderr)

    def test_audit_distinguishes_coverage_from_editorial_readiness(self):
        spec = importlib.util.spec_from_file_location('audit', ROOT / 'scripts/audit-content-batches.py')
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        state = self.state()
        for term in state['terms']:
            term.update(state='needs_research', output_file='/old/checkout/pages.json')
        (self.root / 'schedule-terms.json').write_text(json.dumps(state))
        output = self.root / 'content/batches/test/pages.json'
        output.parent.mkdir(parents=True)
        self.pages[0]['editorial_status'] = 'needs_research'
        for page in self.pages[1:]:
            page['editorial_status'] = 'needs_research'
        output.write_text(json.dumps(self.pages))
        report = module.audit(self.root)
        self.assertTrue(report['coverage_complete'])
        self.assertEqual(report['content_states'], {'needs_research': 3})
        self.assertEqual(len(report['stale_output_paths']), 3)
        output.write_text(json.dumps(self.pages[:1]))
        self.assertEqual(module.audit(self.root)['missing_count'], 2)
        self.pages[0]['content'][0]['source_ids'] = ['unknown']
        output.write_text(json.dumps(self.pages[:1]))
        report = module.audit(self.root)
        self.assertEqual(report['missing_count'], 3)
        self.assertEqual(len(report['invalid_files']), 1)
        self.assertFalse(report['coverage_complete'])
        state['batches'][0].update(state='researching', updated_at='2000-01-01T00:00:00Z')
        snapshot = json.dumps(state)
        (self.root / 'schedule-terms.json').write_text(snapshot)
        report = module.audit(self.root)
        self.assertEqual(report['stale_active_records'], [{'batch_id': 'batch-0001', 'updated_at': '2000-01-01T00:00:00Z'}])
        self.assertEqual((self.root / 'schedule-terms.json').read_text(), snapshot)

    def worker_fixture(self, workers='3', delay='2', error=None):
        state = self.state()
        template = state['batches'][0]
        state['batches'] = []
        for i, term in enumerate(state['terms']):
            batch = copy.deepcopy(template)
            batch.update(batch_id=f'batch-{i+1:04d}', order=i+1, page_ids=[term['page_id']])
            state['batches'].append(batch)
        self.schedule.write_text(json.dumps(state))
        command = [sys.executable, str(ROOT / 'scripts/run-content-workers.py'),
                   '--schedule', str(self.schedule), '--output-dir', str(self.root / 'output'),
                   '--codex', str(self.fake), '--workers', workers, '--max-retries', '0']
        environment = {**os.environ, 'FIXTURE_PAYLOAD': str(self.payload),
                       'FIXTURE_DELAY': delay, 'FIXTURE_COUNT_PER_OUTPUT': '1'}
        if error:
            environment['FIXTURE_BACKEND_ERROR'] = error
        return command, environment

    def test_three_workers_merge_disjoint_batches_without_losing_states(self):
        command, environment = self.worker_fixture()
        process = subprocess.Popen(command, env=environment,
                                   stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        saw_parallel = False
        deadline = time.monotonic() + 15
        while process.poll() is None and time.monotonic() < deadline:
            snapshot = self.state()
            saw_parallel |= sum(t['state'] == 'researching' for t in snapshot['terms']) == 3
            time.sleep(.05)
        if process.poll() is None:
            process.terminate()
        stdout, stderr = process.communicate(timeout=15)
        self.assertEqual(process.returncode, 0, stdout + stderr)
        self.assertTrue(saw_parallel, stdout)
        final = self.state()
        self.assertEqual(final['summary']['ready_for_review'], 3)
        self.assertTrue(all(b['state'] == 'ready_for_review' for b in final['batches']))
        self.assertEqual(len({t['output_file'] for t in final['terms']}), 3)
        self.assertTrue(all(Path(t['output_file']).exists() for t in final['terms']))

    def test_coordinator_backend_error_does_not_start_later_batches(self):
        command, environment = self.worker_fixture(workers='1', delay='0', error='You’ve hit your usage limit.')
        result = subprocess.run(command, env=environment, capture_output=True, text=True, timeout=15)
        self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
        self.assertEqual([b['state'] for b in self.state()['batches']], ['blocked', 'pending', 'pending'])

    def test_coordinator_interrupt_collects_and_saves_active_workers(self):
        command, environment = self.worker_fixture(delay='10')
        process = subprocess.Popen(command, env=environment, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        deadline = time.monotonic() + 10
        while process.poll() is None and time.monotonic() < deadline:
            if sum(t['state'] == 'researching' for t in self.state()['terms']) == 3:
                break
            time.sleep(.05)
        process.terminate()
        stdout, stderr = process.communicate(timeout=20)
        self.assertEqual(process.returncode, 130, stdout + stderr)
        self.assertEqual([b['state'] for b in self.state()['batches']], ['blocked'] * 3)
        self.assertEqual(self.state()['summary']['blocked'], 3)

    def test_interrupt_is_preserved_when_child_has_already_exited(self):
        from unittest.mock import Mock, patch
        spec = importlib.util.spec_from_file_location('runner_unit', RUNNER)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        child = Mock(pid=123)
        child.communicate.side_effect = KeyboardInterrupt()
        child.wait.return_value = 0
        with patch.object(module.subprocess, 'Popen', return_value=child), patch.object(module.os, 'killpg', side_effect=ProcessLookupError()):
            with self.assertRaises(KeyboardInterrupt):
                module.execute(['unused'], 'fixture', self.root / 'stdout.log', self.root / 'stderr.log', 10)

    def test_audit_uses_actual_instants_and_stable_ties_for_versions(self):
        spec = importlib.util.spec_from_file_location('audit_versions', ROOT / 'scripts/audit-content-batches.py')
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        state = self.state()
        for term in state['terms']:
            term.update(state='ready_for_review', output_file='content/a/pages.json')
        state['terms'][0]['output_file'] = 'content/z/pages.json'
        (self.root / 'schedule-terms.json').write_text(json.dumps(state))
        older = copy.deepcopy(self.pages)
        older[0].update(editorial_status='needs_research', updated_at='2026-10-27T12:00:00+03:30')
        newer = copy.deepcopy(self.pages[0])
        newer['updated_at'] = '2026-10-27T10:00:00Z'
        same_instant = copy.deepcopy(older[0])
        same_instant['updated_at'] = '2026-10-27T13:30:00+03:30'
        for directory, pages in [('a', older), ('z', [newer]), ('zz', [same_instant])]:
            file = self.root / 'content' / directory / 'pages.json'
            file.parent.mkdir(parents=True)
            file.write_text(json.dumps(pages))
        report = module.audit(self.root)
        self.assertEqual(report['content_states'], {'ready_for_review': 3})
        self.assertEqual(report['state_mismatches'], [])
        self.assertEqual(len(report['duplicate_pages']), 2)
        self.assertTrue(report['coverage_complete'])


if __name__ == '__main__':
    unittest.main()
