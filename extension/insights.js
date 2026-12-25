// Suggestions for the coming months and Golden Jacket check.
// Pure rules on the data already read from the portal: no network call, nothing stored.
(() => {
  const DAY = 86400000;
  const SOON_DAYS = 183;
  const CSAT_THRESHOLD = 4.75;
  const CSAT_MARGIN = 0.05;     // "close to the threshold"
  const RATE_TARGET = 50;       // response rate (%) under which a score rests on few answers (our own benchmark)
  const GOLDEN_NEAR = 3;        // suggest the Golden Jacket when this many certifications or fewer are missing

  // Certifications to hold at the same time for the AWS Golden Jacket: every active one, betas excluded.
  // AWS changes this list: review it at each release. `until` = last exam day of a retiring certification.
  const LIST_DATE = '2026-12-25';
  const REQUIRED = [
    { name: 'Cloud Practitioner', re: /cloud practitioner/i },
    { name: 'AI Practitioner', re: /\bai practitioner/i },
    { name: 'Solutions Architect - Associate', re: /solutions architect.*associate/i },
    { name: 'Developer - Associate', re: /certified developer.*associate/i },
    { name: 'CloudOps Engineer - Associate', re: /(cloudops|sysops).*associate/i },
    { name: 'Data Engineer - Associate', re: /data engineer.*associate/i },
    { name: 'Machine Learning Engineer - Associate', re: /machine learning engineer.*associate/i },
    { name: 'Solutions Architect - Professional', re: /solutions architect.*professional/i },
    { name: 'DevOps Engineer - Professional', re: /devops engineer.*professional/i },
    { name: 'Generative AI Developer - Professional', re: /generative ai developer.*professional/i },
    { name: 'Security - Specialty', re: /security.*specialty/i },
    { name: 'Advanced Networking - Specialty', re: /advanced networking.*specialty/i, until: '2026-12-31' }
  ];

  const endOf = (iso) => Date.parse(iso + 'T23:59:59Z');
  const isActive = (c, now) => !c.expired && !!c.expires && endOf(c.expires) >= now;
  const short = (n) => String(n).replace(/^AWS Certified /, '');

  function golden(certs, now) {
    const active = (certs || []).filter((c) => isActive(c, now));
    const required = REQUIRED.filter((r) => !r.until || endOf(r.until) >= now);
    const missing = required.filter((r) => !active.some((c) => r.re.test(c.name))).map((r) => r.name);
    return { total: required.length, held: required.length - missing.length, missing, complete: missing.length === 0, listDate: LIST_DATE };
  }

  // Returns [{ level: 'high' | 'watch' | 'idea', key, ...values }], most urgent first.
  function build(data, now) {
    const out = [];
    const add = (level, key, values) => out.push({ level, key, ...values });
    const certs = data.certifications || [];
    const pr = data.progress || {};

    // Certifications that can still be renewed (still on the list). A newer copy of the same one wins.
    const latest = new Map();
    certs.forEach((c) => {
      const r = REQUIRED.find((q) => q.re.test(c.name));
      if (!r || !c.expires || (r.until && endOf(r.until) < endOf(c.expires))) return;
      if (!latest.has(r.name) || latest.get(r.name).expires < c.expires) latest.set(r.name, c);
    });
    const dated = [...latest.values()].map((c) => ({ name: short(c.name), date: c.expires, days: Math.ceil((Date.parse(c.expires + 'T00:00:00Z') - now) / DAY) })).sort((a, b) => a.days - b.days);
    const expired = dated.filter((c) => c.days < 0);
    const soon = dated.filter((c) => c.days >= 0 && c.days <= SOON_DAYS);
    if (expired.length) add('high', 'certExpired', { items: expired });
    if (soon.length) add(soon[0].days <= 60 ? 'high' : 'watch', 'certSoon', { items: soon });

    // CSAT of the year, then trend
    const y = pr.ytd && pr.ytd.responses > 0 ? pr.ytd : null;
    const p = pr.prev && pr.prev.responses > 0 ? pr.prev : null;
    if (y) {
      if (y.csat < CSAT_THRESHOLD) add('high', 'csatLow', { csat: y.csat });
      else if (y.csat < CSAT_THRESHOLD + CSAT_MARGIN) add('watch', 'csatNear', { csat: y.csat });
      else if (p && p.csat - y.csat > CSAT_MARGIN) add('watch', 'csatDown', { csat: y.csat, prev: p.csat });
    }

    // Courses under the threshold on average over the last 12 months (2 rated sessions at least)
    const by = new Map();
    (data.sessions || []).filter((s) => s.csat !== null && s.csat !== undefined && now - Date.parse(s.endDate) <= 365 * DAY)
      .forEach((s) => by.set(s.course, [...(by.get(s.course) || []), s.csat]));
    const weak = [...by].map(([course, v]) => ({ course, n: v.length, csat: v.reduce((a, b) => a + b, 0) / v.length }))
      .filter((c) => c.n >= 2 && c.csat < CSAT_THRESHOLD).sort((a, b) => a.csat - b.csat);
    if (weak.length) add('watch', 'courseLow', { items: weak });

    if (y && y.rate < RATE_TARGET) add('watch', 'rateLow', { rate: y.rate, target: RATE_TARGET });

    // Approved courses: never delivered, or not for a year
    const main = (data.approved || []).filter((c) => !/^AWS Discovery Day/i.test(c.course));
    const never = main.filter((c) => !(c.deliveries > 0)).sort((a, b) => String(b.greenlit || '').localeCompare(String(a.greenlit || '')));
    const stale = main.filter((c) => c.deliveries > 0 && c.lastDelivery && now - Date.parse(c.lastDelivery) > 365 * DAY)
      .sort((a, b) => a.lastDelivery.localeCompare(b.lastDelivery));
    if (never.length) add('idea', 'never', { items: never });
    if (stale.length) add('idea', 'stale', { items: stale });

    // Next AI badge: the one with the fewest prerequisites left
    const badge = (pr.badges || []).filter((b) => !b.done).map((b) => ({ name: b.name.replace(/ Badge$/i, ''), left: b.items.filter((i) => !i.done).map((i) => i.text.replace(/^(Certification|Course|Badge):\s*/i, '')) }))
      .filter((b) => b.left.length).sort((a, b) => a.left.length - b.left.length)[0];
    if (badge) add('idea', 'badge', badge);

    const g = golden(certs, now);
    if (!g.complete && g.missing.length <= GOLDEN_NEAR) add('idea', 'golden', { missing: g.missing });

    const rank = { high: 0, watch: 1, idea: 2 };
    return out.map((o, i) => [o, i]).sort((a, b) => rank[a[0].level] - rank[b[0].level] || a[1] - b[1]).map(([o]) => o);
  }

  window.AAI_INSIGHTS = { golden, build };
})();
