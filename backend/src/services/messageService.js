const Conversation = require("../models/conversationModel");
const Message = require("../models/messageModel");
const MessageRead = require("../models/messageReadModel");

async function sendMessage({ conversationId, senderId, content }) {
  const numericSenderId = Number(senderId);

  if (!content || !content.trim()) {
    const error = new Error("Message content is required");
    error.status = 400;
    throw error;
  }

  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: numericSenderId,
  }).lean();

  if (!conversation) {
    const error = new Error("Conversation not found for sender");
    error.status = 404;
    throw error;
  }

  const message = await Message.create({
    conversation: conversation._id,
    sender: numericSenderId,
    content: content.trim(),
  });

  await MessageRead.create({
    message: message._id,
    user: numericSenderId,
  });

  return {
    id: String(message._id),
    conversationId: String(message.conversation),
    senderId: message.sender,
    content: message.content,
    createdAt: message.createdAt,
  };
}

module.exports = {
  sendMessage,
};

