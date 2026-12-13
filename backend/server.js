import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";
import userRouter from "./routes/userRoute.js";
import taskRouter from "./routes/taskRoute.js";
import orgRouter from "./routes/organizationRoute.js";
import notificationRouter from "./routes/notificationRoute.js";
import sprintRouter from "./routes/sprintRoute.js";
import epicRouter from "./routes/epicRoute.js";
import planRouter from "./routes/planRoute.js";
import boardRouter from "./routes/boardRoute.js";
import roleRouter from "./routes/roleRoute.js";
import githubRouter from "./routes/githubRoute.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
const port = process.env.PORT || 4000;

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://plan-mate-eight.vercel.app",
];

// MIDDLEWARE
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(
  express.json({
    limit: "15mb",
    verify: (req, _res, buf) => {
      if (req.originalUrl && req.originalUrl.startsWith("/api/integrations/github/webhook")) {
        req.rawBody = buf;
      }
    },
  })
);
app.use(express.urlencoded({ extended: true }));

// Ensure DB connection middleware before processing any API route
app.use(async (req, res, next) => {
  if (req.path === "/" || req.method === "OPTIONS") return next();
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("Database connection middleware error:", err.message);
    return res.status(500).json({
      success: false,
      message: `Database connection error: ${err.message}`,
    });
  }
});

// Routes
app.use("/api/user", userRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/organization", orgRouter);
app.use("/api/notifications", notificationRouter);
app.use("/api/sprints", sprintRouter);
app.use("/api/epics", epicRouter);
app.use("/api/plans", planRouter);
app.use("/api/boards", boardRouter);
app.use("/api/roles", roleRouter);
app.use("/api/integrations/github", githubRouter);

app.get("/", (req, res) => {
  res.send("API WORKING");
});

// Centralized Error Handling Middleware (must be registered last)
app.use(errorHandler);

if (process.env.NODE_ENV !== "production") {
  app.listen(port, () => {
    console.log(`Server started on http://localhost:${port}`);
  });
}

export default app;
