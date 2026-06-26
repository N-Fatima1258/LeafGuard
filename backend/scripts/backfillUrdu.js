// One-time: re-translate Urdu fields for all existing treatments.
// Run from your backend root:  node scripts/backfillUrdu.js
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Treatment = require('../models/Treatment');
const translate = require('google-translate-api-x');

const toUrdu = async (fields) => {
  const input = {};
  for (const [k, v] of Object.entries(fields)) if (v && v.trim()) input[k] = v;
  if (Object.keys(input).length === 0) return {};
  try {
    const res = await translate(input, {
      from: 'en', to: 'ur', forceTo: true, client: 'gtx', rejectOnPartialFail: false
    });
    const out = {};
    for (const k of Object.keys(input)) out[k] = res?.[k]?.text || fields[k];
    return out;
  } catch (e) {
    console.warn('  translation failed, keeping English:', e.message);
    return {};
  }
};

(async () => {
  await connectDB();
  const treatments = await Treatment.find();
  console.log(`Re-translating ${treatments.length} treatment(s)…`);

  for (const t of treatments) {
    const ur = await toUrdu({
      diseaseName: t.diseaseName,
      leafCondition: t.leafCondition,
      organicTreatment: t.organicTreatment,
      culturalControl: t.culturalControl,
      chemicalTreatment: t.chemicalTreatment,
    });
    t.diseaseName_ur       = ur.diseaseName       ?? t.diseaseName;
    t.leafCondition_ur     = ur.leafCondition     ?? t.leafCondition;
    t.organicTreatment_ur  = ur.organicTreatment  ?? t.organicTreatment;
    t.culturalControl_ur   = ur.culturalControl   ?? t.culturalControl;
    t.chemicalTreatment_ur = ur.chemicalTreatment ?? t.chemicalTreatment;
    await t.save();
    console.log(`  ✓ ${t.diseaseName}`);
    await new Promise(r => setTimeout(r, 800)); // be gentle on the free endpoint
  }

  console.log('Done.');
  await mongoose.disconnect();
  process.exit(0);
})();