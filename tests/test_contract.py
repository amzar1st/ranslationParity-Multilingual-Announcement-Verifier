"""Tests actual deterministic contract code with a minimal GenVM context shim.
No claim of emulating validator consensus; live tests are documented separately.
"""
import sys, types, importlib.util, unittest, json, copy
class Generic:
    def __class_getitem__(cls, _): return cls
class Map(dict, Generic): pass
class Array(list, Generic): pass
class Contract:
    def __new__(cls):
        obj=super().__new__(cls);obj.records=Map();obj.revisions=Map();obj.ids=Array();return obj
class Return:
    def __init__(self, value): self.calldata=value
identity=lambda fn:fn
context=types.SimpleNamespace(sender_address='0x'+'1'*40)
gl=types.SimpleNamespace(Contract=Contract,public=types.SimpleNamespace(view=identity,write=identity),message=context,vm=types.SimpleNamespace(Return=Return),eq_principle=types.SimpleNamespace(strict_eq=lambda fn:fn()),nondet=types.SimpleNamespace())
m=types.ModuleType('genlayer');m.gl=gl;m.TreeMap=Map;m.DynArray=Array;sys.modules['genlayer']=m
spec=importlib.util.spec_from_file_location('contract','contracts/ranslationparity.py');c=importlib.util.module_from_spec(spec);spec.loader.exec_module(c)
EN='https://example.org/en.txt';ES='https://example.org/es.txt';FIX='https://example.org/fixed.txt'
DOCS={EN:'Closes 15 January.\n\nPrice EUR 20.',ES:'Cierra el 20 de enero.\n\nPrecio 20 EUR.',FIX:'Cierra el 15 de enero.\n\nPrecio 20 EUR.'}
def report(outcome='MATERIAL_DIFFERENCE'):
    rows=[]
    for category in c.CHECKLIST:
        rows.append({'category':category,'outcome':outcome if category=='DEADLINES' else 'CONSISTENT','reason':'Supported by source paragraphs.','en':[{'paragraph':1,'quote':'Closes 15 January.'}] if category=='DEADLINES' else [],'es':[{'paragraph':1,'quote':DOCS[ES].split('\n')[0]}] if category=='DEADLINES' else []})
    return {'findings':rows}
class Tests(unittest.TestCase):
    def setUp(self):
        context.sender_address='0x'+'1'*40
        gl.nondet.web=types.SimpleNamespace(get=lambda url:types.SimpleNamespace(status=200,body=DOCS[url].encode()))
        self.x=c.RanslationParity();self.x.register('forum','Forum',EN,ES)
    def saved(self,n=1):return json.loads(self.x.get_revision('forum',n))
    def test_snapshot_grounding(self):
        r=self.saved();self.assertEqual(r['evidence_hash'],c.digest(r['evidence']));self.assertEqual(len(r['evidence']['en']['paragraphs']),2)
    def test_duplicate(self):
        with self.assertRaises(ValueError):self.x.register('forum','Forum',EN,ES)
    def test_owner_only_revision(self):
        context.sender_address='0x'+'2'*40
        with self.assertRaises(ValueError):self.x.revise('forum',1,EN,FIX)
    def test_stale_revision(self):
        self.x.revise('forum',1,EN,FIX)
        with self.assertRaises(ValueError):self.x.revise('forum',1,EN,ES)
    def test_revision_immutable(self):
        old=self.x.get_revision('forum',1);self.x.revise('forum',1,EN,FIX);self.assertEqual(old,self.x.get_revision('forum',1));self.assertNotEqual(self.saved()['evidence_hash'],self.saved(2)['evidence_hash'])
    def test_unchanged(self):
        with self.assertRaises(ValueError):self.x.revise('forum',1,EN,ES)
    def test_bad_urls(self):
        for url in ['http://example.org/a','https://127.0.0.1/a','https://user:pass@example.org/a','https://example.org:443/a','https://server.internal/a','https://example.org/a#x']:
            with self.subTest(url=url),self.assertRaises(ValueError):c.valid_url(url)
    def test_limits_and_html(self):
        for text in ['','x'*16001,'<html>test</html>','\n\n'.join(['x']*41)]:
            with self.assertRaises(ValueError):c.paragraphs(text)
    def test_fetch_failure_no_write(self):
        gl.nondet.web.get=lambda _:types.SimpleNamespace(status=404,body=b'missing')
        with self.assertRaises(ValueError):self.x.register('missing','Missing',EN,ES)
        self.assertEqual(len(self.x.ids),1)
    def test_forged_quote(self):
        r=report();r['findings'][0]['en'][0]['quote']='Closes 99 January'
        with self.assertRaises(ValueError):c.validate_report(r,self.saved()['evidence'])
    def test_bad_paragraph(self):
        for index in [True,0,99]:
            r=report();r['findings'][0]['en'][0]['paragraph']=index
            with self.assertRaises(ValueError):c.validate_report(r,self.saved()['evidence'])
    def test_missing_side_for_conflict(self):
        r=report();r['findings'][0]['es']=[]
        with self.assertRaises(ValueError):c.validate_report(r,self.saved()['evidence'])
    def test_complete_checklist(self):
        r=report();r['findings'].pop()
        with self.assertRaises(ValueError):c.validate_report(r,self.saved()['evidence'])
    def test_outcomes_and_prose_independence(self):
        a=report();b=copy.deepcopy(a);b['findings'][0]['reason']='Different words, same finding.'
        self.assertEqual(c.decision_key(a),c.decision_key(b));self.assertEqual(c.overall(a),'MATERIAL_DIFFERENCE')
        for result in c.OUTCOMES:
            r=report(result);self.assertEqual(c.overall(r),result)
    def test_validator_rejects_disagreement(self):
        gl.nondet.exec_prompt=lambda *a,**k:report('CONSISTENT')
        def run(leader,validator):
            self.assertFalse(validator(Return(report())));self.assertFalse(validator(Exception('error')))
            raise ValueError('No consensus')
        gl.vm.run_nondet_unsafe=run
        with self.assertRaises(ValueError):self.x.compare('forum',1)
        self.assertIsNone(self.saved()['report'])
    def test_audited_write_once(self):
        gl.nondet.exec_prompt=lambda prompt,**kw:{'valid':True} if prompt.startswith('Audit') else report()
        def run(leader,validator):
            proposed=leader();self.assertTrue(validator(Return(proposed)));return proposed
        gl.vm.run_nondet_unsafe=run;self.x.compare('forum',1)
        self.assertEqual(self.saved()['report']['outcome'],'MATERIAL_DIFFERENCE')
        with self.assertRaises(ValueError):self.x.compare('forum',1)
    def test_audit_rejection(self):
        gl.nondet.exec_prompt=lambda prompt,**kw:{'valid':False} if prompt.startswith('Audit') else report()
        def run(leader,validator):self.assertFalse(validator(Return(leader())));raise ValueError('Audit rejected')
        gl.vm.run_nondet_unsafe=run
        with self.assertRaises(ValueError):self.x.compare('forum',1)
    def test_pagination(self):
        self.assertEqual(len(json.loads(self.x.list_announcements(0,5))),1)
        with self.assertRaises(ValueError):self.x.list_announcements(-1,1)
