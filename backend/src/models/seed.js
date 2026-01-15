const User = require("./userModel");
const Conversation = require("./conversationModel");
const Message = require("./messageModel");
const MessageRead = require("./messageReadModel");

async function seedInitialData() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return;
  }

  const alice = await User.create({
    _id: 1,
    email: "alice@example.com",
    displayName: "Alice",
  });

  const bob = await User.create({
    _id: 2,
    email: "bob@example.com",
    displayName: "Bob",
  });

  const conversation = await Conversation.create({
    participants: [alice._id, bob._id],
  });

  const messages = await Message.create([
    {
      conversation: conversation._id,
      sender: alice._id,
      content: "Hey Bob, how are you?",
    },
    {
      conversation: conversation._id,
      sender: bob._id,
      content: "Hi Alice, I am good. What about you?",
    },
  ]);

  const now = new Date();

  await MessageRead.insertMany(
    messages.map((m) => ({
      message: m._id,
      user: alice._id,
      readAt: now,
    }))
  );
}

module.exports = { seedInitialData };

