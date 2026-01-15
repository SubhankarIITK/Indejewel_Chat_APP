const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema({
  participants: [
    {
      type: Number,
      required: true,
    },
  ],
  createdAt: {
    type: Date,
    default: () => new Date(),
  },
});

const Conversation = mongoose.model("Conversation", conversationSchema);

module.exports = Conversation;

