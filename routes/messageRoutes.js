const express = require("express");
const router = express.Router();
const messageController = require("../controllers/messageController");

// ✅ Send message
router.post("/", messageController.sendMessage);

router.post("/bulk", messageController.sendBulkMessage);

router.get("/history", messageController.getMessageHistory);


module.exports = router;
