import api from "../../lib/axios";

export const getAdsConfig = async () => {
  const response = await api.get("/ads");

  return response.data.data;
};

export const updateAdsConfig = async (data) => {
  const response = await api.put("/ads", data);

  return response.data.data;
};
