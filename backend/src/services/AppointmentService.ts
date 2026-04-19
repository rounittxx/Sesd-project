import { AppointmentRepository } from "../repositories/AppointmentRepository";
import { UserRepository } from "../repositories/UserRepository";
import { NotificationHub } from "../patterns/NotificationHub";
import { ApiError } from "../utils/ApiError";
import { AppointmentStatus } from "../models/Appointment";

export interface BookDTO {
  doctorId: string;
  slot: string; // ISO date string from frontend
  reason?: string;
}

export class AppointmentService {
  constructor(
    private appts = new AppointmentRepository(),
    private users = new UserRepository()
  ) {}

  async book(patientId: string, dto: BookDTO) {
    const doctor = await this.users.findById(dto.doctorId);
    if (!doctor || doctor.role !== "doctor" || !doctor.active) {
      throw ApiError.badRequest("doctor not found / not active");
    }

    const slotDate = new Date(dto.slot);
    if (isNaN(slotDate.getTime())) {
      throw ApiError.badRequest("invalid slot date");
    }
    if (slotDate.getTime() < Date.now()) {
      throw ApiError.badRequest("cannot book a slot in the past");
    }

    const conflict = await this.appts.findConflict(dto.doctorId, slotDate);
    if (conflict) {
      throw ApiError.conflict("doctor already has an appointment at that slot");
    }

    const appt = await this.appts.create({
      patientId: patientId as any,
      doctorId: dto.doctorId as any,
      slot: slotDate,
      status: "CONFIRMED",
      reason: dto.reason,
    });

    await NotificationHub.getInstance().publish("APPOINTMENT_BOOKED", {
      appointmentId: String(appt._id),
      patientId,
      doctorId: dto.doctorId,
      slot: slotDate,
    });

    return appt;
  }

  async cancel(id: string, userId: string) {
    const appt = await this.appts.findById(id);
    if (!appt) throw ApiError.notFound("appointment not found");

    const isOwner =
      String(appt.patientId) === userId || String(appt.doctorId) === userId;
    if (!isOwner) throw ApiError.forbidden("not your appointment");

    if (appt.status === "COMPLETED" || appt.status === "CANCELLED") {
      throw ApiError.badRequest(`cannot cancel a ${appt.status} appointment`);
    }

    const updated = await this.appts.updateStatus(id, "CANCELLED");

    await NotificationHub.getInstance().publish("APPOINTMENT_CANCELLED", {
      appointmentId: id,
      patientId: String(appt.patientId),
      doctorId: String(appt.doctorId),
    });

    return updated;
  }

  async markCompleted(id: string, doctorId: string) {
    const appt = await this.appts.findById(id);
    if (!appt) throw ApiError.notFound("appointment not found");

    if (String(appt.doctorId) !== doctorId) {
      throw ApiError.forbidden("only the assigned doctor can complete this");
    }
    if (appt.status !== "CONFIRMED" && appt.status !== "PENDING") {
      throw ApiError.badRequest(`cannot complete a ${appt.status} appointment`);
    }

    const updated = await this.appts.updateStatus(id, "COMPLETED");

    await NotificationHub.getInstance().publish("APPOINTMENT_COMPLETED", {
      appointmentId: id,
      patientId: String(appt.patientId),
      doctorId: String(appt.doctorId),
    });

    return updated;
  }

  async listForUser(userId: string, role: "patient" | "doctor" | "admin") {
    if (role === "patient") return this.appts.findByPatient(userId);
    if (role === "doctor") return this.appts.findByDoctor(userId);
    return this.appts.findAll();
  }

  async todayForDoctor(doctorId: string) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return this.appts.findAll({
      doctorId,
      slot: { $gte: start, $lte: end },
    });
  }

  async countByStatus(status: AppointmentStatus) {
    return this.appts.countByStatus(status);
  }
}
