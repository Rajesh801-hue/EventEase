
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Users,
  Ticket,
  IndianRupee,
  ArrowLeft,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  X,
  ClipboardList,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import "./AdminDashboard.css";

const emptyForm = {
  title: "",
  description: "",
  category: "Music",
  date: "",
  location: "",
  price: "",
  image: "",
  totalTickets: "",
};

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalUsers: 0,
    totalBookings: 0,
    confirmedBookings: 0,
    totalRevenue: 0,
  });

  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchStats = async () => {
    try {
      const response = await api.get("/events/admin/stats");
      setStats(response.data);
    } catch (error) {
      toast.error("Unable to load dashboard statistics.");
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events");
      setEvents(response.data);
    } catch (error) {
      toast.error("Unable to load events.");
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      setBookingsLoading(true);
      const response = await api.get("/bookings/admin/all");
      setBookings(response.data);
    } catch (error) {
      toast.error("Unable to load all bookings.");
    } finally {
      setBookingsLoading(false);
    }
  };

  const refreshDashboard = async () => {
    await Promise.all([fetchStats(), fetchEvents(), fetchBookings()]);
  };

  useEffect(() => {
    refreshDashboard();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (event) => {
    setEditingId(event._id);
    setForm({
      title: event.title,
      description: event.description,
      category: event.category,
      date: new Date(event.date).toISOString().slice(0, 16),
      location: event.location,
      price: event.price,
      image: event.image || "",
      totalTickets: "",
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const payload = {
        ...form,
        price: Number(form.price),
        date: new Date(form.date).toISOString(),
      };

      if (editingId) {
        delete payload.totalTickets;
        await api.put(`/events/${editingId}`, payload);
        toast.success("Event updated successfully!");
      } else {
        payload.totalTickets = Number(form.totalTickets);
        await api.post("/events", payload);
        toast.success("Event created successfully!");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await refreshDashboard();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to save event."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/events/${eventId}`);
      toast.success("Event deleted successfully!");
      await refreshDashboard();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete event."
      );
    }
  };

  const statCards = [
    {
      title: "Total Events",
      value: stats.totalEvents,
      icon: CalendarDays,
      color: "purple",
    },
    {
      title: "Registered Users",
      value: stats.totalUsers,
      icon: Users,
      color: "blue",
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings,
      icon: Ticket,
      color: "orange",
    },
    {
      title: "Confirmed Revenue",
      value: `₹${stats.totalRevenue.toLocaleString("en-IN")}`,
      icon: IndianRupee,
      color: "green",
    },
  ];

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">EVENTEASE MANAGEMENT</span>
          <h1>Admin Dashboard</h1>
          <p>Manage your events and monitor platform activity.</p>
        </div>

        <Link to="/" className="admin-back-link">
          <ArrowLeft size={18} /> Back to Events
        </Link>
      </header>

      <section className="admin-stats-grid">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <article className="admin-stat-card" key={card.title}>
              <div className={`admin-stat-icon ${card.color}`}>
                <Icon size={23} />
              </div>
              <div>
                <p>{card.title}</p>
                <h2>{loading ? "..." : card.value}</h2>
              </div>
            </article>
          );
        })}
      </section>

      <section className="admin-summary-card">
        <div>
          <h2>Booking Overview</h2>
          <p>Current booking activity across all events.</p>
        </div>

        <div className="admin-booking-count">
          <span>Confirmed bookings</span>
          <strong>{loading ? "..." : stats.confirmedBookings}</strong>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={refreshDashboard}
        >
          <RefreshCw size={17} /> Refresh Dashboard
        </button>
      </section>

      {/* Manage Events */}
      <section className="admin-events-section">
        <div className="admin-events-heading">
          <div>
            <h2>Manage Events</h2>
            <p>Create, update and manage your events.</p>
          </div>

          <button className="admin-add-btn" onClick={openAddForm}>
            <Plus size={18} /> Add New Event
          </button>
        </div>

        {showForm && (
          <form className="admin-event-form" onSubmit={handleSubmit}>
            <div className="admin-form-heading">
              <h3>{editingId ? "Edit Event" : "Create New Event"}</h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="admin-close-btn"
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-form-grid">
              <label>
                Event Title
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Category
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  {["Music", "Sports", "Art", "Comedy", "Technology", "Other"].map(
                    (category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    )
                  )}
                </select>
              </label>

              <label>
                Date and Time
                <input
                  type="datetime-local"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Location
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Ticket Price (₹)
                <input
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </label>

              {!editingId && (
                <label>
                  Total Tickets
                  <input
                    type="number"
                    name="totalTickets"
                    min="1"
                    step="1"
                    value={form.totalTickets}
                    onChange={handleChange}
                    required
                  />
                </label>
              )}

              <label className="admin-full-width">
                Event Image URL (optional)
                <input
                  name="image"
                  type="url"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/event-image.jpg"
                />
              </label>

              <label className="admin-full-width">
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="4"
                  required
                />
              </label>
            </div>

            <button
              type="submit"
              className="admin-save-btn"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Event"
                  : "Create Event"}
            </button>
          </form>
        )}

        {loading ? (
          <p>Loading events...</p>
        ) : events.length === 0 ? (
          <p className="admin-no-events">No events available yet.</p>
        ) : (
          <div className="admin-events-list">
            {events.map((event) => (
              <article className="admin-event-card" key={event._id}>
                <div className="admin-event-information">
                  <span className="admin-event-category">
                    {event.category}
                  </span>
                  <h3>{event.title}</h3>
                  <p>{event.location}</p>
                  <p>
                    {new Date(event.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                  <strong>₹{event.price}</strong>
                  <span className="admin-ticket-availability">
                    {event.availableTickets} / {event.totalTickets} tickets available
                  </span>
                </div>

                <div className="admin-event-actions">
                  <button
                    className="admin-edit-btn"
                    onClick={() => openEditForm(event)}
                  >
                    <Pencil size={16} /> Edit
                  </button>

                  <button
                    className="admin-delete-btn"
                    onClick={() => handleDelete(event._id)}
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* All Bookings */}
      <section className="admin-bookings-section">
        <div className="admin-events-heading">
          <div>
            <h2>
              <ClipboardList size={23} /> All Bookings
            </h2>
            <p>View bookings made by all registered users.</p>
          </div>

          <button className="admin-refresh-btn" onClick={fetchBookings}>
            <RefreshCw size={17} /> Refresh Bookings
          </button>
        </div>

        {bookingsLoading ? (
          <p>Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p className="admin-no-events">No bookings found yet.</p>
        ) : (
          <div className="admin-bookings-list">
            {bookings.map((booking) => (
              <article className="admin-booking-card" key={booking._id}>
                <div className="admin-booking-user">
                  <h3>{booking.user?.name || "Unknown User"}</h3>
                  <p>{booking.user?.email || "User unavailable"}</p>
                  <span>
                    Booking ID: {booking.bookingCode}
                  </span>
                </div>

                <div className="admin-booking-event">
                  <strong>{booking.event?.title || "Event unavailable"}</strong>
                  <p>{booking.event?.location || "Location unavailable"}</p>
                  <p>
                    {booking.event?.date
                      ? new Date(booking.event.date).toLocaleDateString("en-IN")
                      : "Date unavailable"}
                  </p>
                </div>

                <div className="admin-booking-details">
                  <span>{booking.quantity} ticket(s)</span>
                  <strong>
                    ₹{Number(booking.totalAmount).toLocaleString("en-IN")}
                  </strong>
                  <span>
                    {new Date(booking.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </div>

                <span
                  className={`admin-booking-status ${
                    booking.status === "confirmed"
                      ? "confirmed"
                      : "cancelled"
                  }`}
                >
                  {booking.status}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;
