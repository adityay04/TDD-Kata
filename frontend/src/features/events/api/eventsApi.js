
import api from "../../../lib/api/client";

export const getEvents = async (filters = "") => {
  if (typeof filters === "string") {
    const normalizedSearch = filters.trim();

    const response = await api.get("/api/events", {
      params: normalizedSearch ? { search: normalizedSearch } : {},
    });

    return response.data;
  }

  const params = {};

  if (filters.name?.trim()) params.name = filters.name.trim();
  if (filters.venue?.trim()) params.venue = filters.venue.trim();
  if (filters.category?.trim()) params.category = filters.category.trim();
  if (filters.startDate) params.start_date = filters.startDate;
  if (filters.endDate) params.end_date = filters.endDate;
  if (filters.minPrice !== "") params.min_price = filters.minPrice;
  if (filters.maxPrice !== "") params.max_price = filters.maxPrice;

  const response = await api.get("/api/events/search", { params });

  return response.data;
};
