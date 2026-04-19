import { PrescriptionRepository } from "../repositories/PrescriptionRepository";
import { AppointmentRepository } from "../repositories/AppointmentRepository";
import { ApiError } from "../utils/ApiError";

export interface CreatePrescriptionDTO {
  appointmentId: string;
  medicines: string[];
  notes?: string;
}

export class PrescriptionService {
  constructor(
    private repo = new PrescriptionRepository(),
    private appts = new AppointmentRepository()
  ) {}

  async create(doctorId: string, dto: CreatePrescriptionDTO) {
    const appt = await this.appts.findById(dto.appointmentId);
    if (!appt) throw ApiError.notFound("appointment not found");
    if (String(appt.doctorId) !== doctorId) {
      throw ApiError.forbidden("only the assigned doctor can prescribe");
    }
    if (appt.status !== "COMPLETED") {
      throw ApiError.badRequest("appointment must be completed first");
    }

    const exists = await this.repo.findByAppointment(dto.appointmentId);
    if (exists) throw ApiError.conflict("prescription already exists");

    if (!dto.medicines || dto.medicines.length === 0) {
      throw ApiError.badRequest("at least one medicine is required");
    }

    return this.repo.create({
      appointmentId: dto.appointmentId as any,
      medicines: dto.medicines,
      notes: dto.notes,
      issuedAt: new Date(),
    });
  }

  async getByAppointment(appointmentId: string) {
    return this.repo.findByAppointment(appointmentId);
  }

  async listForPatient(patientId: string) {
    // we join via appointments — find all the patient's appointments first
    const appts = await this.appts.findByPatient(patientId);
    const ids = appts.map((a) => a._id);
    return this.repo.findAll({ appointmentId: { $in: ids } });
  }
}
