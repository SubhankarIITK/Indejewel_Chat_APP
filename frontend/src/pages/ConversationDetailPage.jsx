import { useEffect, useState } from "react";
import { openConversation, sendMessage } from "../api/chatApi";
import MessageBubble from "../components/MessageBubble.jsx";

function ConversationDetailPage({
  conversation,
  currentUserId,
  onUnreadCountChange,
  onConversationActivity,
}) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    if (!conversation) {
      setMessages([]);
      return;
    }

    async function loadMessages() {
      setLoading(true);
      setError(null);
      try {
        const result = await openConversation(conversation.id, currentUserId);
        setMessages(result.messages);
        onUnreadCountChange(conversation.id, result.unreadCount);
      } catch (err) {
        setError("Failed to load messages");
      } finally {
        setLoading(false);
      }
    }

    loadMessages();
  }, [conversation && conversation.id, currentUserId]);

  if (!conversation) {
    return (
      <div className="conversation-detail-panel empty">
        <div>Select a conversation to start chatting</div>
      </div>
    );
  }

  async function handleSend(e) {
    e.preventDefault();
    const trimmed = newMessage.trim();
    if (!trimmed) {
      return;
    }
    try {
      await sendMessage(conversation.id, currentUserId, trimmed);
      setNewMessage("");
      const result = await openConversation(conversation.id, currentUserId);
      setMessages(result.messages);
      onUnreadCountChange(conversation.id, result.unreadCount);
      onConversationActivity();
    } catch (err) {
      setError("Failed to send message");
    }
  }

  return (
    <div className="conversation-detail-panel">
      <div className="conversation-header">
        <div className="conversation-title">
          {conversation.otherUser.displayName}
        </div>
      </div>
      <div className="messages-container">
        {loading && <div className="panel-status">Loading messages…</div>}
        {error && <div className="panel-status error">{error}</div>}
        {!loading && messages.length === 0 && (
          <div className="panel-status">No messages in this conversation yet</div>
        )}
        <div className="messages-list">
          {messages.map((m) => (
            <MessageBubble
              key={m.id}
              message={m}
              isOwn={m.senderId === currentUserId}
            />
          ))}
        </div>
      </div>
      <form className="message-input-row" onSubmit={handleSend}>
        <input
          type="text"
          className="message-input"
          placeholder="Type a message"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <button type="submit" className="send-button">
          Send
        </button>
      </form>
    </div>
  );
}

export default ConversationDetailPage;
