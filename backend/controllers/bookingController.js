
const mongoose = require("mongoose");
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const QRCode = require("qrcode");
const crypto = require("crypto");

const createBooking = async (req, res) => {
  try {
    // Admin accounts cannot book tickets
    if (req.user.role === "admin") {
      return res.status(403).json({
        message: "Admins are not allowed to book tickets",
      });
    }

    const { eventId, quantity } = req.body;
    const ticketQuantity = Number(quantity);

    if (
      !mongoose.isValidObjectId(eventId) ||
      !Number.isInteger(ticketQuantity) ||
      ticketQuantity < 1 ||
      ticketQuantity > 10
    ) {
      return res.status(400).json({
        message: "Provide a valid event and ticket quantity (1–10)",
      });
    }

    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableTickets: { $gte: ticketQuantity },
        date: { $gt: new Date() },
      },
      { $inc: { availableTickets: -ticketQuantity } },
      { new: true }
    );

    if (!event) {
      return res.status(400).json({
        message: "Event unavailable or not enough tickets remaining",
      });
    }

    try {
      const bookingCode = crypto.randomUUID();

      const booking = await Booking.create({
        user: req.user.id,
        event: event._id,
        quantity: ticketQuantity,
        totalAmount: event.price * ticketQuantity,
        bookingCode,
      });

      const qrCode = await QRCode.toDataURL(bookingCode);

      return res.status(201).json({
        message: "Booking confirmed!",
        booking,
        event: event.title,
        qrCode,
      });
    } catch (error) {
      await Event.updateOne(
        { _id: event._id },
        { $inc: { availableTickets: ticketQuantity } }
      );
      throw error;
    }
  } catch (error) {
    console.error("Booking error:", error.message);
    res.status(500).json({ message: "Failed to create booking" });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate("event", "title date location image price")
      .sort({ createdAt: -1 });

    const bookingsWithQR = await Promise.all(
      bookings.map(async (booking) => {
        const qrCode = await QRCode.toDataURL(booking.bookingCode);

        return {
          ...booking.toObject(),
          qrCode,
        };
      })
    );

    res.json(bookingsWithQR);
  } catch (error) {
    console.error("Fetch bookings error:", error.message);
    res.status(500).json({ message: "Failed to fetch bookings" });
  }
};

// Admin: View all bookings from all users
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("event", "title date location")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    console.error("Admin bookings error:", error.message);
    res.status(500).json({
      message: "Failed to fetch all bookings",
    });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user.id,
      status: "confirmed",
    });

    if (!booking) {
      return res.status(404).json({
        message: "Active booking not found",
      });
    }

    const event = await Event.findOne({
      _id: booking.event,
      date: { $gt: new Date() },
    });

    if (!event) {
      return res.status(400).json({
        message: "Past events cannot be cancelled",
      });
    }

    booking.status = "cancelled";
    await booking.save();

    await Event.updateOne(
      { _id: event._id },
      { $inc: { availableTickets: booking.quantity } }
    );

    res.json({ message: "Booking cancelled successfully" });
  } catch (error) {
    console.error("Cancel booking error:", error.message);
    res.status(500).json({ message: "Failed to cancel booking" });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  cancelBooking,
};
