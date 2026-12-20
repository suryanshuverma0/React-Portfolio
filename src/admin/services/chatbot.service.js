import api from "../../lib/axios";

const data = (response) => response.data.data;

export const getChatbotConfig = async () => data(await api.get("/chatbot"));

export const updateChatbotConfig = async (config) => data(await api.put("/chatbot", config));

export const saveChatbotKey = async (provider, apiKey) => data(await api.put(`/chatbot/keys/${provider}`, { apiKey }));

export const removeChatbotKey = async (provider) => data(await api.delete(`/chatbot/keys/${provider}`));

export const testChatbotProvider = async (provider) => data(await api.post("/chatbot/test", { provider }));

export const getChatbotUsage = async (days = 30) => data(await api.get("/chatbot/usage", { params: { days } }));

export const getChatbotKnowledge = async () => data(await api.get("/chatbot/knowledge"));

export const getChatbotConversations = async (page = 1) =>
  data(await api.get("/chatbot/conversations", { params: { page } }));

export const getChatbotConversation = async (id) => data(await api.get(`/chatbot/conversations/${id}`));

export const deleteChatbotConversation = async (id) => data(await api.delete(`/chatbot/conversations/${id}`));

export const deleteAllChatbotConversations = async () => data(await api.delete("/chatbot/conversations"));
