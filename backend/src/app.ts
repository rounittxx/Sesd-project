import express, { Request, Response } from "express";
import cors from "cors";
import morgan from "morgan";
import "express-async-errors"; // lets async handlers throw naturally

import { env } from "./config/env";
import { errorHandler, notFound } from "./middleware/errorHandler";

import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import appointmentRoutes from "./routes/appointment.routes";
import prescriptionRoutes from "./routes/prescription.routes";
import billRoutes, { billController } from "./routes/bill.routes";
import adminRoutes from "./routes/admin.routes";

import {
  NotificationHub,
  loggerObserver,
  inboxObserver,
} from "./patterns/NotificationHub";
import { wireBillingObserver } from "./services/BillingService";

export function buildApp() {
  const app = express();

  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  if (env.nodeEnv !== "test") app.use(morgan("dev"));

  // health check
  app.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // api routes
  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/appointments", appointmentRoutes);
  app.use("/api/prescriptions", prescriptionRoutes);
  app.use("/api/bills", billRoutes);
  app.use("/api/admin", adminRoutes);

  // 404 + error handler (must be last)
  app.use(notFound);
  app.use(errorHandler);

  // wire up observers once per process
  const hub = NotificationHub.getInstance();
  hub.subscribe("APPOINTMENT_BOOKED", loggerObserver);
  hub.subscribe("APPOINTMENT_BOOKED", inboxObserver("patientId"));
  hub.subscribe("APPOINTMENT_BOOKED", inboxObserver("doctorId"));
  hub.subscribe("APPOINTMENT_CANCELLED", loggerObserver);
  hub.subscribe("APPOINTMENT_CANCELLED", inboxObserver("patientId"));
  hub.subscribe("APPOINTMENT_COMPLETED", loggerObserver);
  hub.subscribe("USER_REGISTERED", loggerObserver);

  // billing listens for completion events
  wireBillingObserver(billController.svc);

  return app;
}
