
require("dotenv").config();

const mongoose = require("mongoose");
const Event = require("./models/Event");

const events = [
  {
    title: "Sunburn Music Festival",
    description: "Experience an unforgettable night of electronic music and live performances.",
    category: "Music",
    date: new Date("2027-01-20T18:00:00"),
    location: "Goa, India",
    price: 1499,
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea",
    totalTickets: 500,
    availableTickets: 500,
  },
  {
    title: "Champions Cricket Night",
    description: "Enjoy an exciting cricket event with fellow sports fans.",
    category: "Sports",
    date: new Date("2027-02-15T17:00:00"),
    location: "Visakhapatnam, India",
    price: 799,
    image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da",
    totalTickets: 300,
    availableTickets: 300,
  },
  {
    title: "Creative Art Expo",
    description: "Explore inspiring artwork, creativity and local artists.",
    category: "Art",
    date: new Date("2027-03-10T10:00:00"),
    location: "Hyderabad, India",
    price: 499,
    image: "https://images.unsplash.com/photo-1531058020387-3be344556be6",
    totalTickets: 200,
    availableTickets: 200,
  },
  {
    title: "Comedy Night Live",
    description: "An evening filled with laughter and amazing stand-up comedy.",
    category: "Comedy",
    date: new Date("2027-04-05T19:00:00"),
    location: "Bengaluru, India",
    price: 599,
    image: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca",
    totalTickets: 250,
    availableTickets: 250,
  },
];

const seedEvents = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Event.deleteMany({});
    await Event.insertMany(events);

    console.log("Sample events added successfully!");
  } catch (error) {
    console.error("Error adding events:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedEvents();
