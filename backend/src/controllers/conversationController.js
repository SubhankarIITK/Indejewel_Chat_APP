const {
  listConversationsForUser,
  openConversation,
} = require("../services/conversationService");

async function getConversations(req, res, next) {
  try {
    const userId = Number(req.query.userId);
    if (!userId) {
      const error = new Error("userId query parameter is required");
      error.status = 400;
      throw error;
    }
    const conversations = await listConversationsForUser(userId);
    res.json({ conversations });
  } catch (error) {
    next(error);
  }
}

async function getConversationMessages(req, res, next) {
  try {
    const userId = Number(req.query.userId);
    const conversationId = req.params.id;
    if (!userId || !conversationId) {
      const error = new Error("userId and conversation id are required");
      error.status = 400;
      throw error;
    }
    const result = await openConversation(conversationId, userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getConversations,
  getConversationMessages,
};
