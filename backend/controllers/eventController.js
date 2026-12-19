
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const User = require("../models/User");

const getEvents = async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (category && category !== "All Events") {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ];
    }

    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch events" });
  }
};

const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json(event);
  } catch (error) {
    res.status(400).json({ message: "Invalid event ID" });
  }
};

const createEvent = async (req, res) => {
  try {
    const {
      title, description, category, date,
      location, price, image, totalTickets,
    } = req.body;

    if (
      !title || !description || !category || !date ||
      !location || price === undefined || totalTickets === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required event details",
      });
    }

    const tickets = Number(totalTickets);
    const ticketPrice = Number(price);

    if (
      !Number.isInteger(tickets) || tickets < 1 ||
      !Number.isFinite(ticketPrice) || ticketPrice < 0 ||
      Number.isNaN(Date.parse(date)) ||
      new Date(date) <= new Date()
    ) {
      return res.status(400).json({
        message: "Please provide a valid future date, price and ticket quantity",
      });
    }

    const event = await Event.create({
      title, description, category, date, location,
      price: ticketPrice,
      image: image || "",
      totalTickets: tickets,
      availableTickets: tickets,
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: "Failed to create event" });
  }
};

const updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json(event);
  } catch (error) {
    res.status(400).json({ message: "Failed to update event" });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete event" });
  }
};

// Admin dashboard statistics
const getAdminStats = async (req, res) => {
  try {
    const [totalEvents, totalUsers, totalBookings, confirmedBookings] =
      await Promise.all([
        Event.countDocuments(),
        User.countDocuments({ role: "user" }),
        Booking.countDocuments(),
        Booking.countDocuments({ status: "confirmed" }),
      ]);

    const revenueResult = await Booking.aggregate([
      { $match: { status: "confirmed" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    res.json({
      totalEvents,
      totalUsers,
      totalBookings,
      confirmedBookings,
      totalRevenue: revenueResult[0]?.total || 0,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch admin statistics" });
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getAdminStats,
};
