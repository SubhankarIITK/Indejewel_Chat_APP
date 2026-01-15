import { useState, useEffect } from "react";
import { getConversations } from "./api/chatApi";
import ConversationListPage from "./pages/ConversationListPage.jsx";
import ConversationDetailPage from "./pages/ConversationDetailPage.jsx";

function App() {
  const [currentUserId, setCurrentUserId] = useState(1);
  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [error, setError] = useState(null);

  async function loadConversations() {
    setLoadingConversations(true);
    setError(null);
    try {
      const data = await getConversations(currentUserId);
      setConversations(data);
    } catch (err) {
      setError("Failed to load conversations");
    } finally {
      setLoadingConversations(false);
    }
  }

  useEffect(() => {
    setSelectedConversationId(null);
    loadConversations();
  }, [currentUserId]);

  const selectedConversation = conversations.find(
    (c) => c.id === selectedConversationId
  );

  function handleConversationSelected(conversationId) {
    setSelectedConversationId(conversationId);
  }

  function handleConversationUnreadUpdated(conversationId, unreadCount) {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId ? { ...c, unreadCount } : c
      )
    );
  }

  function handleRefreshConversations() {
    loadConversations();
  }

  function handleUserChange(event) {
    const value = Number(event.target.value);
    if (value === 1 || value === 2) {
      setCurrentUserId(value);
    }
  }

  return (
    <div className="app-shell">
      <div className="user-switcher">
        <label className="user-switcher-label">
          Active user:
          <select
            className="user-switcher-select"
            value={currentUserId}
            onChange={handleUserChange}
          >
            <option value={1}>Alice (user 1)</option>
            <option value={2}>Bob (user 2)</option>
          </select>
        </label>
      </div>
      <ConversationListPage
        conversations={conversations}
        currentUserId={currentUserId}
        loading={loadingConversations}
        error={error}
        selectedConversationId={selectedConversationId}
        onSelectConversation={handleConversationSelected}
      />
      <ConversationDetailPage
        conversation={selectedConversation}
        currentUserId={currentUserId}
        onUnreadCountChange={handleConversationUnreadUpdated}
        onConversationActivity={handleRefreshConversations}
      />
    </div>
  );
}

export default App;
