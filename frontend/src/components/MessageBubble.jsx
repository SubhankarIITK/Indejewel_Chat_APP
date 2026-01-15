function formatTime(value) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function MessageBubble({ message, isOwn }) {
  return (
    <div
      className={`message-row ${isOwn ? "own" : "other"}`}
    >
      <div className={`message-bubble ${isOwn ? "own" : "other"}`}>
        <div className="message-content">{message.content}</div>
        <div className="message-meta">
          <span className="message-time">
            {formatTime(message.createdAt)}
          </span>
          {!isOwn && (
            <span className="message-read-indicator">
              {message.isRead ? "Read" : "Unread"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default MessageBubble;

