"""Review-only evidence schema validation. No database or identity API."""
import copy,json
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
p=Path(__file__).resolve().parents[3]/'docs/master/ASSESSMENT-EVIDENCE-SCHEMA.json'
schema=json.loads(p.read_text())
Draft202012Validator.check_schema(schema);v=Draft202012Validator(schema,format_checker=FormatChecker())
practice={
 "schemaVersion":"1-draft","assessmentId":"fixture-opaque-000001","protocolId":"m-arithmetic","protocolVersion":"2026-12-28.1","criteriaVersion":"released-263",
 "administration":{"mode":"public-practice","preRegistered":False,"startedAt":"2026-12-28T00:00:00Z","endedAt":"2026-12-28T00:03:00Z","freshInput":"public-fresh-seed","allowedConditionsSummary":"Public browser practice, nothing verified."},
 "result":{"status":"unverified-practice","scoringRule":"exact integers","score":20,"total":20,"timingSatisfied":True,"invalidReasons":[]},
 "review":{"status":"not-verified"}
}
assert v.is_valid(practice)
for mutate in [
 lambda x:x['review'].update(status='accepted'),
 lambda x:x['result'].update(status='criterion-met'),
 lambda x:x['administration'].update(privateEmail='example@example.invalid'),
 lambda x:x['administration'].update(privateEvidenceRef='https://example.invalid/private-secret'),
 lambda x:x['result'].update(invalidReasons=['hidden tab']*21)
]:
 r=copy.deepcopy(practice);mutate(r);assert not v.is_valid(r),r
observer=copy.deepcopy(practice)
observer['administration'].update(mode='independent-observer',preRegistered=True,freshInput='independently-issued-unseen',allowedConditionsSummary='Independent unseen use; exact published conditions.')
observer['result'].update(status='criterion-met',manualReviewRequired=False)
observer['review'].update(status='accepted',reviewerRole='approved-independent-reviewer',decisionAt='2026-12-28T00:04:00Z')
assert v.is_valid(observer)
for mutate in [
 lambda x:x['result'].update(status='criterion-not-met'),
 lambda x:x['result'].update(invalidReasons=['interrupted']),
 lambda x:x['result'].update(manualReviewRequired=True),
 lambda x:x['administration'].update(preRegistered=False),
 lambda x:x['administration'].update(freshInput='public-fresh-seed'),
 lambda x:x['review'].update(reviewerRole='not-applicable')
]:
 r=copy.deepcopy(observer);mutate(r);assert not v.is_valid(r),r
print('PASS: review-only evidence contract rejects public verification, invalid accepted outcomes, public seeds, absent preregistration and extra private fields.')
