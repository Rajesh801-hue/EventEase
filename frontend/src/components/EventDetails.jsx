
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  CalendarDays,
  MapPin,
  Ticket,
  ArrowLeft,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./EventDetails.css";

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`);
        setEvent(response.data);
      } catch (error) {
        toast.error("Unable to load event details.");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id, navigate]);

  const handleProceedCheckout = () => {
    if (!user) {
      toast.error("Please log in to book tickets.");
      navigate("/login");
      return;
    }

    if (event.availableTickets < quantity) {
      toast.error("Not enough tickets available.");
      return;
    }

    setShowCheckout(true);
  };

  const handlePayment = async () => {
    try {
      setBooking(true);

      await api.post("/bookings", {
        eventId: id,
        quantity: Number(quantity),
      });

      toast.success("Demo payment successful! Booking confirmed.");
      navigate("/my-bookings");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Payment failed. Please try again."
      );
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return <p className="event-loading">Loading event...</p>;
  }

  if (!event) return null;

  const totalAmount = Number(event.price) * quantity;

  return (
    <div className="event-details-page">
      <button
        className="back-btn"
        onClick={() =>
          showCheckout
            ? setShowCheckout(false)
            : navigate("/")
        }
      >
        <ArrowLeft size={18} />
        {showCheckout ? "Back to event" : "Back to events"}
      </button>

      <div className="event-details-card">
        <img
          className="event-details-image"
          src={
            event.image ||
            "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000"
          }
          alt={event.title}
        />

        <div className="event-details-content">
          <span className="details-category">{event.category}</span>
          <h1>{event.title}</h1>

          <p className="details-description">
            {event.description}
          </p>

          <div className="details-meta">
            <p>
              <CalendarDays size={18} />
              {new Date(event.date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>

            <p>
              <MapPin size={18} />
              {event.location}
            </p>

            <p>
              <Ticket size={18} />
              {event.availableTickets} tickets available
            </p>
          </div>

          {!showCheckout ? (
            <div className="booking-panel">
              <div>
                <span className="price-label">Ticket price</span>
                <h2>
                  {Number(event.price) === 0
                    ? "Free"
                    : `₹${event.price}`}
                </h2>
              </div>

              <label htmlFor="ticket-quantity">
                Number of tickets
              </label>

              <select
                id="ticket-quantity"
                value={quantity}
                onChange={(e) =>
                  setQuantity(Number(e.target.value))
                }
              >
                {Array.from(
                  {
                    length: Math.min(
                      10,
                      event.availableTickets
                    ),
                  },
                  (_, index) => index + 1
                ).map((number) => (
                  <option key={number} value={number}>
                    {number}
                  </option>
                ))}
              </select>

              <h3>Total: ₹{totalAmount}</h3>

              <button
                className="confirm-booking-btn"
                onClick={handleProceedCheckout}
                disabled={event.availableTickets < 1}
              >
                Proceed to Checkout
              </button>
            </div>
          ) : (
            <div className="booking-panel checkout-panel">
              <h2>Checkout</h2>

              <p>
                <Ticket size={18} />
                {quantity} ticket(s)
              </p>

              <p>
                <CreditCard size={18} />
                Simulated online payment
              </p>

              <div className="checkout-total">
                <span>Total Amount</span>
                <h2>₹{totalAmount}</h2>
              </div>

              <p className="demo-payment-note">
                <ShieldCheck size={18} />
                Demo checkout only. No real money will be charged.
              </p>

              <button
                className="confirm-booking-btn"
                onClick={handlePayment}
                disabled={booking}
              >
                {booking
                  ? "Processing Payment..."
                  : `Pay ₹${totalAmount} (Demo)`}
              </button>

              <button
                className="checkout-back-btn"
                onClick={() => setShowCheckout(false)}
                disabled={booking}
              >
                Go Back
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EventDetails;
