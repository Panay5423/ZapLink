const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI || "mongodb://localhost:27017/zaplink";
    if (uri.endsWith('/')) {
      uri = `${uri}zaplink`;
    }
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully to:", uri);
  } catch (error) {
    console.error("DB connection error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
