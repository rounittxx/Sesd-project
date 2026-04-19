export type Role = "patient" | "doctor" | "admin";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  specialisation?: string;
  consultationFee?: number;
  availableDays?: string[];
  bloodGroup?: string;
  active?: boolean;
}

export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED";

export interface Appointment {
  _id: string;
  patientId: string | User;
  doctorId: string | User;
  slot: string;
  status: AppointmentStatus;
  reason?: string;
  createdAt: string;
}

export interface Prescription {
  _id: string;
  appointmentId: string;
  medicines: string[];
  notes?: string;
  issuedAt: string;
}

export interface Bill {
  _id: string;
  appointmentId: string;
  amount: number;
  currency: string;
  strategy: "consultation" | "followUp" | "insurance";
  paid: boolean;
  issuedAt: string;
}
