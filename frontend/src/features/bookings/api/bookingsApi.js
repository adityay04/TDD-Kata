
import api from "../../../lib/api/client";

export const createBooking = async (bookingData) => {
  const response = await api.post(
    `/api/events/${bookingData.event_id}/book`,
    { tickets: bookingData.tickets },
  );
  return response.data;
};

export const getMyBookings = async () => {
  const response = await api.get("/api/bookings/me");
  return response.data;
};

export const cancelBooking = async (bookingId) => {
  const response = await api.post(
    `/api/bookings/${bookingId}/cancel`,
  );
  return response.data;
};
