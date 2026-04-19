// Seed script — run with `npm run seed` after `npm install`.
// Creates an admin, two doctors and a patient so the app is usable right away.

import { Database } from "../config/database";
import { UserRepository } from "../repositories/UserRepository";
import { UserFactory } from "../patterns/UserFactory";
import { logger } from "./logger";

async function seed() {
  await Database.getInstance().connect();
  const repo = new UserRepository();

  const people = [
    {
      role: "admin" as const,
      name: "Super Admin",
      email: "admin@medicare.local",
      password: "Admin@123",
    },
    {
      role: "doctor" as const,
      name: "Dr. Anita Rao",
      email: "anita@medicare.local",
      password: "Doctor@123",
      specialisation: "Cardiology",
      consultationFee: 800,
      licenseNumber: "MH-CARD-1022",
    },
    {
      role: "doctor" as const,
      name: "Dr. Vikram Shah",
      email: "vikram@medicare.local",
      password: "Doctor@123",
      specialisation: "Dermatology",
      consultationFee: 600,
      licenseNumber: "MH-DERM-2310",
    },
    {
      role: "patient" as const,
      name: "Rohan Patel",
      email: "rohan@medicare.local",
      password: "Patient@123",
      bloodGroup: "B+",
      dob: "2002-06-10",
      phone: "9876543210",
      address: "Mumbai, IN",
    },
  ];

  for (const p of people) {
    const existing = await repo.findByEmail(p.email);
    if (existing) {
      logger.info(`skip — ${p.email} exists`);
      continue;
    }
    const data = await UserFactory.build(p as any);
    const u = await repo.create(data);
    logger.info(`seeded ${u.role}: ${u.email}`);
  }

  await Database.getInstance().disconnect();
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
