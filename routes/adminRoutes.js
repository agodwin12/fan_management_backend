const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");

// ✅ Stats routes
router.get("/fans", adminController.getFanStats);
router.get("/messages", adminController.getMessageStats);

module.exports = router;
