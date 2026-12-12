
import api from "../../../lib/api/client";

export const createEvent = async (eventData) => {
  const response = await api.post("/api/events", eventData);
  return response.data;
};

export const updateEvent = async (eventId, eventData) => {
  const response = await api.put(`/api/events/${eventId}`, eventData);
  return response.data;
};

export const deleteEvent = async (eventId) => {
  await api.delete(`/api/events/${eventId}`);
};

export const addSeats = async (event, additionalSeats) => {
  const response = await api.post(
    `/api/events/${event.id}/add-seats`,
    { seats: additionalSeats },
  );
  return response.data;
};
