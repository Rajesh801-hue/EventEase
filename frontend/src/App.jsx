
import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useNavigate,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import {
  Search,
  MapPin,
  CalendarDays,
  ArrowRight,
  Ticket,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "./services/api";
import { useAuth } from "./context/AuthContext";
import EventDetails from "./components/EventDetails";
import MyBookings from "./pages/MyBookings";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import "./App.css";

const categories = ["All Events", "Music", "Sports", "Art", "Comedy"];

function HomePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Events");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get("/events");
        setEvents(response.data);
      } catch (error) {
        console.error("Failed to fetch events:", error);
        toast.error("Unable to load events.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesCategory =
        category === "All Events" || event.category === category;

      const matchesSearch =
        event.title?.toLowerCase().includes(search.toLowerCase()) ||
        event.location?.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [events, category, search]);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <div className="app">
      <nav className="navbar">
        <Link to="/" className="logo">
          Event<span>Ease</span>
        </Link>

        <div className="nav-links">
          <a href="#events">Explore Events</a>
          <a href="#about">About</a>

          {user && user.role !== "admin" && (
            <Link to="/my-bookings">My Bookings</Link>
          )}

          {user?.role === "admin" && (
            <Link to="/admin">
              <ShieldCheck size={16} /> Admin Dashboard
            </Link>
          )}
        </div>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="welcome-user">Hi, {user.name}</span>
              <button className="nav-login" onClick={handleLogout}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-login">Log In</Link>
              <Link to="/register" className="nav-register">
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">MAKE EVERY MOMENT COUNT</span>
          <h1>
            Discover Events.
            <br />
            <span>Experience More.</span>
          </h1>
          <p>
            Find exciting events happening around you and book your
            tickets with ease.
          </p>

          <div className="hero-search">
            <Search size={21} />
            <input
              type="text"
              placeholder="Search events or locations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              onClick={() =>
                document.getElementById("events")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
            >
              Explore
            </button>
          </div>
        </div>
      </section>

      <section className="events-section" id="events">
        <div className="section-heading">
          <div>
            <span className="section-tag">FIND YOUR NEXT EXPERIENCE</span>
            <h2>Explore Events</h2>
            <p>Discover experiences worth remembering.</p>
          </div>
        </div>

        <div className="category-list">
          {categories.map((item) => (
            <button
              key={item}
              className={`category-btn ${category === item ? "active" : ""}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="empty-events">Loading events...</p>
        ) : filteredEvents.length === 0 ? (
          <div className="empty-events">
            <Ticket size={42} />
            <h3>No events found</h3>
            <p>
              There are no events matching your search right now.
              Please check back soon!
            </p>
          </div>
        ) : (
          <div className="events-grid">
            {filteredEvents.map((event) => (
              <article className="event-card" key={event._id}>
                <div className="event-image">
                  <img
                    src={
                      event.image ||
                      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800"
                    }
                    alt={event.title}
                  />
                  <span className="event-category">{event.category}</span>
                </div>

                <div className="event-info">
                  <h3>{event.title}</h3>

                  <p className="event-detail">
                    <CalendarDays size={16} />
                    {new Date(event.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>

                  <p className="event-detail">
                    <MapPin size={16} />
                    {event.location}
                  </p>

                  <div className="event-bottom">
                    <div>
                      <span className="price-label">Starting from</span>
                      <strong>
                        {Number(event.price) === 0
                          ? "Free"
                          : `₹${event.price}`}
                      </strong>
                    </div>

                    {user?.role === "admin" ? (
                      <span className="admin-event-label">
                        Admin View
                      </span>
                    ) : (
                      <button
                        className="event-book-btn"
                        onClick={() => navigate(`/events/${event._id}`)}
                      >
                        Book Now <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="about-section" id="about">
        <h2>Making Every Event Special</h2>
        <p>
          EventEase brings exciting experiences together in one place.
          Discover, explore and book your next unforgettable moment.
        </p>
      </section>

      <footer className="footer">
        <Link to="/" className="logo">
          Event<span>Ease</span>
        </Link>
        <p>© 2026 EventEase. All rights reserved.</p>
      </footer>
    </div>
  );
}

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route
        path="/events/:id"
        element={
          user?.role === "admin"
            ? <Navigate to="/" replace />
            : <EventDetails />
        }
      />

      <Route
        path="/my-bookings"
        element={
          user && user.role !== "admin"
            ? <MyBookings />
            : <Navigate to="/" replace />
        }
      />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/admin"
        element={
          user?.role === "admin"
            ? <AdminDashboard />
            : <Navigate to="/" replace />
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
