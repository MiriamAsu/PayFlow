import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import walletRoutes from "./routes/walletRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import paystackRoutes from "./routes/paystackRoutes.js";
import transferRoutes from "./routes/transferRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

const app = express();

const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:5173",
  ...(process.env.NODE_ENV !== "production"
    ? ["http://localhost:5174"]
    : []),
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

/*
 * Paystack webhook route comes before
 * express.json() because the webhook may
 * require the raw request body.
 */
app.use(
  "/api/paystack",
  paystackRoutes
);

/*
 * IMPORTANT:
 * This MUST come before the transfer routes.
 * It allows Express to read JSON request bodies.
 */
app.use(express.json());

/*
 * Health check
 */
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "PayFlow API is running",
  });
});

/*
 * Application routes
 */
app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/wallet",
  walletRoutes
);

app.use(
  "/api/transactions",
  transactionRoutes
);

app.use(
  "/api/transfers",
  transferRoutes
);

app.use("/api/payments", paymentRoutes);

/*
 * 404 handler
 */
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

export default app;