import { logger } from "../utils/logger";

// Observer pattern — a tiny pub/sub for domain events.
// Services publish events (like "APPOINTMENT_BOOKED") and any number of
// listeners can react without the service knowing about them.

export type DomainEvent =
  | "APPOINTMENT_BOOKED"
  | "APPOINTMENT_CANCELLED"
  | "APPOINTMENT_COMPLETED"
  | "USER_REGISTERED";

export type Listener = (payload: unknown) => void | Promise<void>;

export class NotificationHub {
  private static instance: NotificationHub | null = null;
  private listeners: Map<DomainEvent, Listener[]> = new Map();

  private constructor() {}

  static getInstance(): NotificationHub {
    if (!NotificationHub.instance) {
      NotificationHub.instance = new NotificationHub();
    }
    return NotificationHub.instance;
  }

  subscribe(event: DomainEvent, fn: Listener) {
    const list = this.listeners.get(event) ?? [];
    list.push(fn);
    this.listeners.set(event, list);
  }

  async publish(event: DomainEvent, payload: unknown) {
    const list = this.listeners.get(event) ?? [];
    for (const fn of list) {
      try {
        await fn(payload);
      } catch (err) {
        logger.error(`listener for ${event} failed`, err);
      }
    }
  }
}

// --- Built-in observers ---------------------------------------------------

// Just logs whatever event happens. Useful for debugging.
export const loggerObserver: Listener = (payload) => {
  logger.info("event fired", payload);
};

// A very simple in-memory "inbox" so the frontend can show notifications
// per user. Replace with real email/SMS in production.
type InboxEntry = { userId: string; message: string; at: Date };
const inbox: InboxEntry[] = [];

export const inboxObserver = (userIdField: "patientId" | "doctorId") => {
  return (payload: unknown) => {
    const p = payload as Record<string, unknown>;
    const uid = String(p?.[userIdField] ?? "");
    if (!uid) return;
    inbox.push({
      userId: uid,
      message: `Event: ${JSON.stringify(p).slice(0, 120)}`,
      at: new Date(),
    });
  };
};

export function readInbox(userId: string): InboxEntry[] {
  return inbox.filter((e) => e.userId === userId).slice(-20).reverse();
}
