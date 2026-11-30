// CarWise — 12-month financial model (all CHF). Run: node scripts/financial-model.mjs
// Every number below is an ASSUMPTION to be replaced by measured data during validation.
const months = [...Array(12).keys()].map((i) => i + 1);

const base = {
  // SEO-led organic ramp in Romandie (no big paid budget). Realistic curve:
  visitors: [1500, 2500, 3500, 5000, 6500, 8000, 10000, 12000, 14500, 17000, 20000, 23000],
};

const scenarios = {
  conservative: {
    visitorMult: 0.5, startRate: 0.18, completion: 0.45,
    reportConv: 0.010, passConv: 0.003, inspConv: 0.005, insConv: 0.010, finConv: 0.0,
    dealers: [0,0,0,0,0,0,1,1,2,2,3,3], affiliateCPC: 0,
    marketing: 500,
  },
  realistic: {
    visitorMult: 1, startRate: 0.25, completion: 0.55,
    reportConv: 0.020, passConv: 0.006, inspConv: 0.010, insConv: 0.020, finConv: 0.004,
    dealers: [0,0,0,0,0,0,2,3,4,5,6,8], affiliateCPC: 0.10,
    marketing: 1500,
  },
  aggressive: {
    visitorMult: 2.2, startRate: 0.30, completion: 0.65,
    reportConv: 0.035, passConv: 0.010, inspConv: 0.015, insConv: 0.030, finConv: 0.006,
    dealers: [0,0,0,0,0,2,4,7,10,13,16,20], affiliateCPC: 0.15,
    marketing: 5000,
  },
};

const price = {
  report: 14.9, pass: 29, inspectionFee: 35, insuranceLead: 30, financeLead: 50, dealerSub: 149,
  stripePct: 0.029, stripeFix: 0.30, // card fees, per transaction (approx.)
  clicksPerCompleter: 1.5,
};
// Revenue stream go-live month (sequencing = Phase 3 of the roadmap)
const live = { report: 2, pass: 4, inspection: 3, insurance: 5, finance: 8, dealers: 7, affiliate: 9 };

const fixedCosts = (m) => ({
  hostingAndTools: 180,          // Vercel Pro, Supabase Pro, domain, email, analytics, monitoring
  aiApi: 60,                     // LLM calls for report narrative (structured data does the scoring)
  dataLicensing: m >= 7 ? 800 : 0, // valuation / reliability data licence — price TO BE NEGOTIATED
  content: 1500,                 // freelance FR automotive writer + photos/video for SEO & social
  legalAccounting: 350,          // fiduciary, T&Cs, nDSG privacy, intermediary registrations
  insurance: 60,                 // RC professionnelle
});
const founderSalary = 7000;      // shown separately: model is "cash" (founder unpaid) vs "fully loaded"

function run(name, s) {
  const rows = [];
  let cumCash = 0, cumLoaded = 0, beCash = null, beLoaded = null;
  for (const m of months) {
    const visitors = Math.round(base.visitors[m - 1] * s.visitorMult);
    const completers = Math.round(visitors * s.startRate * s.completion);
    const reports = m >= live.report ? Math.round(completers * s.reportConv) : 0;
    const passes = m >= live.pass ? Math.round(completers * s.passConv) : 0;
    const inspections = m >= live.inspection ? Math.round(completers * s.inspConv) : 0;
    const insLeads = m >= live.insurance ? Math.round(completers * s.insConv) : 0;
    const finLeads = m >= live.finance ? Math.round(completers * s.finConv) : 0;
    const dealers = s.dealers[m - 1];
    const clicks = m >= live.affiliate ? Math.round(completers * price.clicksPerCompleter) : 0;

    const revDirect = reports * price.report + passes * price.pass;
    const paymentFees = (reports + passes) * price.stripeFix + revDirect * price.stripePct;
    const revenue = revDirect + inspections * price.inspectionFee + insLeads * price.insuranceLead +
      finLeads * price.financeLead + dealers * price.dealerSub + clicks * s.affiliateCPC;
    const fc = fixedCosts(m);
    const opex = Object.values(fc).reduce((a, b) => a + b, 0) + s.marketing + paymentFees;
    const gross = revenue - paymentFees - fc.aiApi; // gross profit after direct variable costs
    const net = revenue - opex;
    const payingCustomers = reports + passes;
    const cac = payingCustomers ? s.marketing / payingCustomers : null;
    const arpu = completers ? revenue / completers : 0;
    cumCash += net; cumLoaded += net - founderSalary;
    if (beCash === null && net >= 0) beCash = m;
    if (beLoaded === null && net - founderSalary >= 0) beLoaded = m;
    rows.push({ m, visitors, completers, reports, passes, inspections, insLeads, finLeads, dealers, clicks,
      revenue, opex, gross, net, cac, arpu, cumCash });
  }
  return { name, rows, beCash, beLoaded, cumCash, cumLoaded };
}

const f = (n) => (n === null ? '—' : Math.round(n).toLocaleString('de-CH'));
for (const [name, s] of Object.entries(scenarios)) {
  const r = run(name, s);
  console.log(`\n#### ${name[0].toUpperCase() + name.slice(1)} scenario\n`);
  console.log('| Month | Visitors | Advisor completions | Reports | Passes | Inspections | Ins. leads | Dealers | Revenue | OpEx | Gross profit | Net (founder unpaid) | CAC / paying cust. | Rev / completion |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const x of r.rows) {
    console.log(`| M${x.m} | ${f(x.visitors)} | ${f(x.completers)} | ${x.reports} | ${x.passes} | ${x.inspections} | ${x.insLeads} | ${x.dealers} | ${f(x.revenue)} | ${f(x.opex)} | ${f(x.gross)} | ${f(x.net)} | ${f(x.cac)} | ${x.arpu.toFixed(2)} |`);
  }
  const yr = r.rows.reduce((a, x) => ({ rev: a.rev + x.revenue, opex: a.opex + x.opex }), { rev: 0, opex: 0 });
  console.log(`\n**Year 1:** revenue CHF ${f(yr.rev)} · OpEx CHF ${f(yr.opex)} · cumulative net (founder unpaid) CHF ${f(r.cumCash)} · cumulative net incl. founder salary CHF ${f(r.cumLoaded)}.`);
  console.log(`**Monthly break-even:** founder unpaid → ${r.beCash ? 'M' + r.beCash : 'not reached in 12 months'} · incl. CHF ${f(founderSalary)}/month founder salary → ${r.beLoaded ? 'M' + r.beLoaded : 'not reached in 12 months'}.`);
}
