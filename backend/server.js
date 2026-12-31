import "dotenv/config";
import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";
import userRoutes from "./routes/user.routes.js";
import passwordResetRoutes from "./routes/passwordReset.routes.js";

const app = express();

app.set("trust proxy", 1);

const allowedOrigins = [
  "https://frontend-navy-sigma-d9svgwh7dt.vercel.app",
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      const error = new Error("Not allowed by CORS");
      error.statusCode = 403;
      callback(error);
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.use(express.json());

let dbConnection;

const ensureDBConnection = async (req, res, next) => {
  try {
    if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
      throw new Error("MONGO_URI and JWT_SECRET are required");
    }

    if (!dbConnection) {
      dbConnection = connectDB().catch((error) => {
        dbConnection = null;
        throw error;
      });
    }

    await dbConnection;
    next();
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      message: "Database connection failed",
    });
  }
};

app.use(ensureDBConnection);

app.get("/", (req, res) => {
  res.json({
    message: "Plan API is running",
  });
});

app.use("/api/users", userRoutes);
app.use("/api/password", passwordResetRoutes);

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err?.message === "Not allowed by CORS" || err?.statusCode === 403) {
    return res.status(403).json({
      message: "Not allowed by CORS",
    });
  }

  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid JSON payload",
    });
  }

  console.error("Unhandled server error:", err);
  return res.status(500).json({
    message: "Internal server error",
  });
});

export default app;