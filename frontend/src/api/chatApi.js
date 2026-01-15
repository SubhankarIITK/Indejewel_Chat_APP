import apiClient from "./client";

export async function getConversations(userId) {
  const response = await apiClient.get("/conversations", {
    params: { userId },
  });
  return response.data.conversations;
}

export async function openConversation(conversationId, userId) {
  const response = await apiClient.get(`/conversations/${conversationId}/messages`, {
    params: { userId },
  });
  return response.data;
}

export async function sendMessage(conversationId, senderId, content) {
  const response = await apiClient.post("/messages", {
    conversationId,
    senderId,
    content,
  });
  return response.data.message;
}

