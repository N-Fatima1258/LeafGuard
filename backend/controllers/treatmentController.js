const Treatment = require('../models/Treatment');
const translate = require('google-translate-api-x');

/* ── Translation helper ──────────────────────────────────────────────────────
   Translates ALL treatment text fields to Urdu in a SINGLE batched request.
   Batching (one request instead of five) is far less likely to hit Google's
   rate limit. Any field that fails falls back to its English text, so saving
   is never blocked. */
const translateTreatmentFields = async (fields) => {
  // Collect only the non-empty English fields to send for translation
  const input = {};
  for (const [key, val] of Object.entries(fields)) {
    if (val && val.trim()) input[key] = val;
  }

  const translated = {};
  if (Object.keys(input).length > 0) {
    try {
      const res = await translate(input, {
        from: 'en',
        to: 'ur',
        forceTo: true,             // 'ur' is valid; skip the language lookup
        client: 'gtx',             // avoids occasional 403 responses
        rejectOnPartialFail: false // a single failed field returns null, not a throw
      });
      for (const key of Object.keys(input)) {
        translated[key] = res?.[key]?.text || fields[key]; // fall back to English
      }
    } catch (e) {
      console.warn('Urdu translation failed, falling back to English:', e.message);
    }
  }

  // Build the *_ur object; fall back to English wherever translation is missing
  return {
    diseaseName_ur:       translated.diseaseName       ?? fields.diseaseName       ?? '',
    leafCondition_ur:     translated.leafCondition     ?? fields.leafCondition     ?? '',
    organicTreatment_ur:  translated.organicTreatment  ?? fields.organicTreatment  ?? '',
    culturalControl_ur:   translated.culturalControl   ?? fields.culturalControl   ?? '',
    chemicalTreatment_ur: translated.chemicalTreatment ?? fields.chemicalTreatment ?? '',
  };
};

const getAllTreatments = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = search
      ? { $or: [
          { diseaseName: { $regex: search, $options: 'i' } },
          { diseaseClass: { $regex: search, $options: 'i' } },
        ] }
      : {};
    const treatments = await Treatment.find(filter).sort({ diseaseName: 1 }).lean();
    res.json({ success: true, treatments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const getTreatmentByClass = async (req, res) => {
  try {
    const treatment = await Treatment.findOne({ diseaseClass: req.params.diseaseClass }).lean();
    if (!treatment) return res.status(404).json({ success: false, error: 'No treatment record found for this disease' });
    res.json({ success: true, treatment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Field-level autocomplete: returns distinct matching values for a given field
const suggestField = async (req, res) => {
  try {
    const { field, q } = req.query;
    const allowed = ['diseaseName', 'leafCondition', 'organicTreatment', 'culturalControl', 'chemicalTreatment'];
    if (!allowed.includes(field)) return res.status(400).json({ success: false, error: 'Invalid field' });
    if (!q || q.trim().length < 1) return res.json({ success: true, suggestions: [] });

    const docs = await Treatment.find({ [field]: { $regex: q, $options: 'i' } })
      .select(field)
      .limit(8)
      .lean();
    const suggestions = [...new Set(docs.map(d => d[field]))];
    res.json({ success: true, suggestions });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const addTreatment = async (req, res) => {
  try {
    const { diseaseClass, diseaseName, leafCondition, organicTreatment, culturalControl, chemicalTreatment } = req.body;
    if (!diseaseClass || !diseaseName || !leafCondition || !organicTreatment || !culturalControl || !chemicalTreatment) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }
    const exists = await Treatment.findOne({ diseaseClass });
    if (exists) return res.status(400).json({ success: false, error: 'Treatment for this disease already exists. Edit it instead.' });

    // Auto-translate English text to Urdu before saving
    const urduFields = await translateTreatmentFields({ diseaseName, leafCondition, organicTreatment, culturalControl, chemicalTreatment });

    const treatment = await new Treatment({
      diseaseClass, diseaseName, leafCondition, organicTreatment, culturalControl, chemicalTreatment,
      ...urduFields,
    }).save();

    res.status(201).json({ success: true, treatment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const updateTreatment = async (req, res) => {
  try {
    const { diseaseName, leafCondition, organicTreatment, culturalControl, chemicalTreatment } = req.body;
    if (!diseaseName || !leafCondition || !organicTreatment || !culturalControl || !chemicalTreatment) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }

    // Re-translate on every edit so Urdu stays in sync with the latest English text
    const urduFields = await translateTreatmentFields({ diseaseName, leafCondition, organicTreatment, culturalControl, chemicalTreatment });

    const treatment = await Treatment.findByIdAndUpdate(
      req.params.id,
      { diseaseName, leafCondition, organicTreatment, culturalControl, chemicalTreatment, ...urduFields },
      { new: true }
    );
    if (!treatment) return res.status(404).json({ success: false, error: 'Treatment not found' });
    res.json({ success: true, treatment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

const deleteTreatment = async (req, res) => {
  try {
    await Treatment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Treatment deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = { getAllTreatments, getTreatmentByClass, suggestField, addTreatment, updateTreatment, deleteTreatment };