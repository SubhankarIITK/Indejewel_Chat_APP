const mongoose = require("mongoose");

const messageReadSchema = new mongoose.Schema({
  message: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Message",
    required: true,
  },
  user: {
    type: Number,
    ref: "User",
    required: true,
  },
  readAt: {
    type: Date,
    default: () => new Date(),
  },
});

messageReadSchema.index({ message: 1, user: 1 }, { unique: true });

const MessageRead = mongoose.model("MessageRead", messageReadSchema);

module.exports = MessageRead;

