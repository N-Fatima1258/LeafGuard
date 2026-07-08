const ScanHistory = require("../models/ScanHistory");

// @desc    Get all scans for logged-in user
// @route   GET /api/scans/history
exports.getScanHistory = async (req, res) => {
  try {
    const scans = await ScanHistory.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(200);
    res.json({ success: true, scans });
  } catch (err) {
    console.error("Fetch history error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// @desc    Save a scan result
// @route   POST /api/scans/save
exports.saveScan = async (req, res) => {
  try {
    const {
      prediction,
      confidence,
      is_healthy,
      disease_info,
      top3_predictions,
      model_used,
      imageUrl,
    } = req.body;

    const scan = new ScanHistory({
      userId: req.user.id,
      prediction,
      confidence,
      is_healthy,
      disease_info,
      top3_predictions,
      model_used,
      imageUrl,
    });

    await scan.save();
    res.json({ success: true, scan });
  } catch (err) {
    console.error("Save scan error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// @desc    Delete a scan record
// @route   DELETE /api/scans/:id
exports.deleteScan = async (req, res) => {
  try {
    const scan = await ScanHistory.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id, // security: only owner can delete
    });

    if (!scan)
      return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true });
  } catch (err) {
    console.error("Delete scan error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
