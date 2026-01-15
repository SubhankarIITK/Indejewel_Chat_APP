const { sendMessage } = require("../services/messageService");

async function createMessage(req, res, next) {
  try {
    const { conversationId, senderId, content } = req.body;
    const message = await sendMessage({
      conversationId,
      senderId,
      content,
    });
    res.status(201).json({ message });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createMessage,
};
