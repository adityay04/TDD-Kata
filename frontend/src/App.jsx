
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "./features/auth/pages/LoginPage";
import RegisterPage from "./features/auth/pages/RegisterPage";
import EventsPage from "./features/events/pages/EventsPage";
import BookingPage from "./features/bookings/pages/BookingPage";
import MyBookingsPage from "./features/bookings/pages/MyBookingsPage";
import AdminPage from "./features/admin/pages/AdminPage";
import LandingPage from "./features/landing/pages/LandingPage";

import ProtectedRoute from "./components/layout/ProtectedRouter";
import Navbar from "./components/layout/Navbar";

const AppLayout = ({ children }) => (
  <div className="page-enter">
    <Navbar />
    {children}
  </div>
);

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <AppLayout>
                <EventsPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/events/:eventId/book"
          element={
            <ProtectedRoute>
              <AppLayout>
                <BookingPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <AppLayout>
                <MyBookingsPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AppLayout>
                <AdminPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<LandingPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
