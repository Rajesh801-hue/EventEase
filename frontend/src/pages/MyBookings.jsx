
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, MapPin, Ticket, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import "./MyBookings.css";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState("");
  const navigate = useNavigate();

  const fetchBookings = async () => {
    try {
      const response = await api.get("/bookings/my-bookings");
      setBookings(response.data);
    } catch (error) {
      toast.error("Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancelling(bookingId);
      await api.patch(`/bookings/${bookingId}/cancel`);

      toast.success("Booking cancelled successfully!");
      await fetchBookings();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to cancel booking."
      );
    } finally {
      setCancelling("");
    }
  };

  if (loading) {
    return <p className="bookings-loading">Loading your bookings...</p>;
  }

  return (
    <div className="my-bookings-page">
      <button className="bookings-back-btn" onClick={() => navigate("/")}>
        <ArrowLeft size={18} /> Back to events
      </button>

      <div className="bookings-heading">
        <span>YOUR EVENT EXPERIENCES</span>
        <h1>My Bookings</h1>
        <p>All your tickets and booking details in one place.</p>
      </div>

      {bookings.length === 0 ? (
        <div className="no-bookings">
          <Ticket size={50} />
          <h2>No bookings yet</h2>
          <p>Explore events and book your first experience!</p>
          <button onClick={() => navigate("/")}>Explore Events</button>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <article className="booking-card" key={booking._id}>
              <div className="booking-event-image">
                <img
                  src={
                    booking.event?.image ||
                    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800"
                  }
                  alt={booking.event?.title || "Event"}
                />
              </div>

              <div className="booking-information">
                <div className="booking-title-row">
                  <h2>{booking.event?.title || "Event unavailable"}</h2>
                  <span className={`booking-status ${booking.status}`}>
                    {booking.status}
                  </span>
                </div>

                <p className="booking-detail">
                  <CalendarDays size={17} />
                  {booking.event?.date
                    ? new Date(booking.event.date).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )
                    : "Date unavailable"}
                </p>

                <p className="booking-detail">
                  <MapPin size={17} />
                  {booking.event?.location || "Location unavailable"}
                </p>

                <p className="booking-detail">
                  <Ticket size={17} />
                  {booking.quantity} ticket(s)
                </p>

                <div className="booking-summary">
                  <div>
                    <span>Booking ID</span>
                    <strong>{booking.bookingCode}</strong>
                  </div>
                  <div>
                    <span>Total amount</span>
                    <strong>₹{booking.totalAmount}</strong>
                  </div>
                </div>

                {booking.status === "confirmed" && (
                  <button
                    className="cancel-booking-btn"
                    onClick={() => handleCancel(booking._id)}
                    disabled={cancelling === booking._id}
                  >
                    {cancelling === booking._id
                      ? "Cancelling..."
                      : "Cancel Booking"}
                  </button>
                )}
              </div>

              {booking.status === "confirmed" && booking.qrCode && (
                <div className="booking-qr">
                  <img src={booking.qrCode} alt="Booking QR code" />
                  <span>Entry QR Ticket</span>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
