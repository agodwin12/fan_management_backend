const express = require("express");
const router = express.Router();
const fanController = require("../controllers/fanController");

// ✅ Add new fan
router.post("/", fanController.addFan);

// ✅ Get all fans
router.get("/", fanController.getFans);

// ✅ Get single fan by ID
router.get("/:id", fanController.getFanById);

// ✅ Delete fan by ID
router.delete("/:id", fanController.deleteFan);

//update
router.put("/:id", fanController.updateFan);

// ✅ Export route
router.get("/export/excel", fanController.exportFansExcel);
router.get("/export/csv", fanController.exportFansCSV);

module.exports = router;
