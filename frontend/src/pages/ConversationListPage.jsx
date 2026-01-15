import ConversationListItem from "../components/ConversationListItem.jsx";

function ConversationListPage({
  conversations,
  loading,
  error,
  selectedConversationId,
  onSelectConversation,
}) {
  return (
    <div className="conversation-list-panel">
      <h2 className="panel-title">Conversations</h2>
      {loading && <div className="panel-status">Loading conversations…</div>}
      {error && <div className="panel-status error">{error}</div>}
      {!loading && conversations.length === 0 && (
        <div className="panel-status">No conversations yet</div>
      )}
      <ul className="conversation-list">
        {conversations.map((conversation) => (
          <ConversationListItem
            key={conversation.id}
            conversation={conversation}
            isSelected={conversation.id === selectedConversationId}
            onClick={() => onSelectConversation(conversation.id)}
          />
        ))}
      </ul>
    </div>
  );
}

export default ConversationListPage;

