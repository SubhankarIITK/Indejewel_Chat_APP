function ConversationListItem({ conversation, isSelected, onClick }) {
  const unreadCount = conversation.unreadCount || 0;
  const lastActivity =
    conversation.lastMessageAt &&
    new Date(conversation.lastMessageAt).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <li
      className={`conversation-list-item ${
        isSelected ? "selected" : ""
      }`}
      onClick={onClick}
    >
      <div className="conversation-main">
        <div className="conversation-name">
          {conversation.otherUser.displayName}
        </div>
        {lastActivity && (
          <div className="conversation-time">{lastActivity}</div>
        )}
      </div>
      <div className="conversation-meta">
        {unreadCount > 0 && (
          <span className="unread-badge">{unreadCount}</span>
        )}
      </div>
    </li>
  );
}

export default ConversationListItem;

