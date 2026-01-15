const express = require("express");
const {
  getConversations,
  getConversationMessages,
} = require("../controllers/conversationController");

const router = express.Router();

router.get("/", getConversations);
router.get("/:id/messages", getConversationMessages);

module.exports = router;

