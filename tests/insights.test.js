// Run: node tests/insights.test.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const w = {};
new Function('window', fs.readFileSync(path.join(__dirname, '../extension/insights.js'), 'utf8'))(w);
const { golden, build } = w.AAI_INSIGHTS;
const at = (d) => Date.parse(d + 'T12:00:00Z');
const NAMES = ['Cloud Practitioner', 'AI Practitioner', 'Solutions Architect - Associate', 'Developer - Associate', 'SysOps Administrator - Associate', 'Data Engineer - Associate',
  'Machine Learning Engineer - Associate', 'Solutions Architect - Professional', 'DevOps Engineer - Professional', 'Generative AI Developer – Professional', 'Security - Specialty', 'Advanced Networking - Specialty'];
const mk = (names, expires = '2028-06-01') => names.map((n) => ({ name: 'AWS Certified ' + n, expires, expired: false }));
let g = golden(mk(NAMES), at('2026-12-25'));
assert.deepStrictEqual([g.total, g.complete], [11, true]);
g = golden(mk(NAMES.slice(0, 11)), at('2026-12-25')); assert.strictEqual(g.complete, true); // Advanced Networking not required
g = golden(mk(NAMES.slice(0, 10)), at('2026-12-25')); assert.deepStrictEqual(g.missing, ['Security - Specialty']);
g = golden(mk(NAMES.slice(0, 11)), at('2027-01-01')); assert.deepStrictEqual([g.total, g.complete], [11, true]);
g = golden([...mk(NAMES.slice(1)), ...mk(['Cloud Practitioner'], '2026-12-01')], at('2026-12-25')); assert.deepStrictEqual(g.missing, ['Cloud Practitioner']);
g = golden(mk(['AI Business Strategist', 'Machine Learning - Specialty', 'Machine Learning Engineer - Associate']), at('2026-12-25')); assert.strictEqual(g.held, 1);
assert.strictEqual(golden(undefined, at('2026-12-25')).held, 0);
const keys = (d, t = '2026-12-25') => build(d, at(t)).map((i) => i.key);
assert.deepStrictEqual(keys({}), []);
assert.deepStrictEqual(keys({ certifications: mk(NAMES) }), []);
assert.deepStrictEqual(keys({ certifications: mk(NAMES, '2027-02-01') })[0], 'certSoon');
assert.deepStrictEqual(build({ certifications: mk(['Advanced Networking - Specialty'], '2027-02-01') }, at('2026-12-25')).map((i) => i.key), []); // cannot be renewed
const pr = (csat, rate = 80, prev = 4.9) => ({ progress: { ytd: { csat, responses: 9, rate }, prev: { csat: prev, responses: 9, rate: 80 }, badges: [] } });
assert.deepStrictEqual(keys(pr(4.7)), ['csatLow']); assert.deepStrictEqual(keys(pr(4.77)), ['csatNear']);
assert.deepStrictEqual(keys(pr(4.82)), ['csatDown']); assert.deepStrictEqual(keys(pr(4.95)), []); assert.deepStrictEqual(keys(pr(4.95, 30)), ['rateLow']);
assert.deepStrictEqual(keys({ progress: { ytd: { csat: 0, responses: 0, rate: 0 } } }), []);
const S = (csat, endDate) => ({ course: 'X', csat, endDate });
assert.deepStrictEqual(keys({ sessions: [S(4.5, '2026-10-01'), S(4.6, '2026-11-01')] }), ['courseLow']);
assert.deepStrictEqual(keys({ sessions: [S(4.5, '2025-10-01'), S(4.6, '2026-11-01')] }), []);
assert.deepStrictEqual(keys({ approved: [{ course: 'A', deliveries: 0 }, { course: 'B', deliveries: 2, lastDelivery: '2025-01-01' }] }), ['never', 'stale']);
console.log('insights: all tests passed');
