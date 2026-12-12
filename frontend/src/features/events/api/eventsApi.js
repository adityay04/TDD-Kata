
import api from "../../../lib/api/client";

export const getEvents = async (search = "") => {
  const normalizedSearch = search.trim();

  const response = await api.get("/api/events", {
    params: normalizedSearch
      ? { search: normalizedSearch }
      : {},
  });

  return response.data;
};
