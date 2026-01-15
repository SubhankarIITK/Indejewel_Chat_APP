const mongoose = require("mongoose");
const Conversation = require("../models/conversationModel");
const User = require("../models/userModel");
const Message = require("../models/messageModel");
const MessageRead = require("../models/messageReadModel");

async function listConversationsForUser(userId) {
  const numericUserId = Number(userId);

  const conversations = await Conversation.find({
    participants: numericUserId,
  }).lean();

  if (conversations.length === 0) {
    return [];
  }

  const conversationIds = conversations.map((c) => c._id);

  const lastMessages = await Message.aggregate([
    {
      $match: {
        conversation: { $in: conversationIds },
      },
    },
    {
      $group: {
        _id: "$conversation",
        lastMessageAt: { $max: "$createdAt" },
      },
    },
  ]);

  const lastMap = new Map(
    lastMessages.map((row) => [String(row._id), row.lastMessageAt])
  );

  const unreadAgg = await Message.aggregate([
    {
      $match: {
        conversation: { $in: conversationIds },
        sender: { $ne: numericUserId },
      },
    },
    {
      $lookup: {
        from: "messagereads",
        let: { messageId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$message", "$$messageId"] },
                  { $eq: ["$user", numericUserId] },
                ],
              },
            },
          },
        ],
        as: "reads",
      },
    },
    {
      $match: {
        reads: { $size: 0 },
      },
    },
    {
      $group: {
        _id: "$conversation",
        unreadCount: { $sum: 1 },
      },
    },
  ]);

  const unreadMap = new Map(
    unreadAgg.map((row) => [String(row._id), row.unreadCount])
  );

  const otherUserIds = [];
  const conversationToOtherUserId = new Map();

  conversations.forEach((conversation) => {
    const otherId = conversation.participants.find(
      (participantId) => participantId !== numericUserId
    );
    conversationToOtherUserId.set(String(conversation._id), otherId);
    if (otherId != null && !otherUserIds.includes(otherId)) {
      otherUserIds.push(otherId);
    }
  });

  const users = await User.find({ _id: { $in: otherUserIds } }).lean();
  const userMap = new Map(users.map((user) => [user._id, user]));

  return conversations
    .map((conversation) => {
      const key = String(conversation._id);
      const otherId = conversationToOtherUserId.get(key);
      const otherUser = userMap.get(otherId);

      return {
        id: key,
        otherUser: otherUser
          ? {
              id: otherUser._id,
              displayName: otherUser.displayName,
            }
          : {
              id: otherId,
              displayName: "Unknown",
            },
        lastMessageAt: lastMap.get(key) || conversation.createdAt,
        unreadCount: unreadMap.get(key) || 0,
      };
    })
    .sort(
      (a, b) =>
        new Date(b.lastMessageAt).getTime() -
        new Date(a.lastMessageAt).getTime()
    );
}

async function openConversation(conversationId, userId) {
  const numericUserId = Number(userId);
  const convObjectId = new mongoose.Types.ObjectId(conversationId);

  const conversation = await Conversation.findOne({
    _id: convObjectId,
    participants: numericUserId,
  }).lean();

  if (!conversation) {
    const error = new Error("Conversation not found for user");
    error.status = 404;
    throw error;
  }

  const session = await mongoose.startSession();

  let result;

  await session.withTransaction(async () => {
    const messages = await Message.find({
      conversation: convObjectId,
    })
      .sort({ createdAt: 1 })
      .session(session)
      .lean();

    const messageIds = messages.map((message) => message._id);

    const reads = await MessageRead.find({
      message: { $in: messageIds },
      user: numericUserId,
    })
      .session(session)
      .lean();

    const readSet = new Set(reads.map((read) => String(read.message)));

    const unreadMessageIds = messages
      .filter(
        (message) =>
          message.sender !== numericUserId &&
          !readSet.has(String(message._id))
      )
      .map((message) => message._id);

    if (unreadMessageIds.length > 0) {
      const now = new Date();
      const docs = unreadMessageIds.map((messageId) => ({
        message: messageId,
        user: numericUserId,
        readAt: now,
      }));
      await MessageRead.insertMany(docs, {
        session,
        ordered: false,
      });
      unreadMessageIds.forEach((id) => readSet.add(String(id)));
    }

    const messagesWithFlags = messages.map((message) => ({
      id: String(message._id),
      conversationId: String(message.conversation),
      senderId: message.sender,
      content: message.content,
      createdAt: message.createdAt,
      isRead: readSet.has(String(message._id)),
    }));

    const unreadAfter = await Message.aggregate([
      {
        $match: {
          conversation: convObjectId,
          sender: { $ne: numericUserId },
        },
      },
      {
        $lookup: {
          from: "messagereads",
          let: { messageId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$message", "$$messageId"] },
                    { $eq: ["$user", numericUserId] },
                  ],
                },
              },
            },
          ],
          as: "reads",
        },
      },
      {
        $match: {
          reads: { $size: 0 },
        },
      },
      {
        $group: {
          _id: "$conversation",
          unreadCount: { $sum: 1 },
        },
      },
    ]).session(session);

    const unreadCount =
      unreadAfter.length > 0 ? unreadAfter[0].unreadCount : 0;

    result = {
      messages: messagesWithFlags,
      unreadCount,
    };
  });

  session.endSession();

  return result;
}

module.exports = {
  listConversationsForUser,
  openConversation,
};
