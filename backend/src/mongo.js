const mongoose = require("mongoose");
const { MONGODB_URI, MONGODB_DB_NAME } = require("./config");

async function connectMongo() {
  if (!MONGODB_URI) {
    console.warn("[MongoDB] MONGODB_URI not set. Running without MongoDB connection.");
    return;
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      dbName: MONGODB_DB_NAME,
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`[MongoDB] Connected to Atlas (db: ${MONGODB_DB_NAME})`);
  } catch (error) {
    console.error("[MongoDB] Connection failed:", error.message);
    process.exit(1);
  }
}

module.exports = {
  connectMongo,
  mongoose,
};
