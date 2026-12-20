import api from "../lib/axios";

export const getChatbotPublic = async () => {
  const response = await api.get("/chatbot/public");

  return response.data.data;
};

export const sendChatMessage = async (payload) => {
  const response = await api.post("/chatbot/chat", payload, { timeout: 45000 });

  return response.data.data;
};
