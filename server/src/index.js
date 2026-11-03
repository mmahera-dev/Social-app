import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";

const required = ["MONGODB_URI", "JWT_SECRET", "CLIENT_ORIGIN"];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(", ")}`);
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET must be at least 32 characters long.");
  process.exit(1);
}

const port = Number(process.env.PORT) || 4000;

try {
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`Nexus API listening on http://localhost:${port}`));
} catch (error) {
  console.error("Unable to connect to MongoDB:", error);
  process.exit(1);
}
