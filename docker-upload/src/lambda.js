import serverless from "serverless-http";
import connectDB from "./config/db.js";
import app from "./app.js";

// Runs once when Lambda starts, then the connection is reused
await connectDB();

export const handler = serverless(app);
