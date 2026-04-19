import { useEffect, useState } from "react";
import { api } from "../api/client";
import { User } from "../types";

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<User[]>([]);
  const [q, setQ] = useState("");
  const [booking, setBooking] = useState<User | null>(null);
  const [slot, setSlot] = useState("");
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const r = await api.get("/users/doctors", {
      params: q ? { specialisation: q } : {},
    });
    setDoctors(r.data);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function book() {
    if (!booking) return;
    setMsg("");
    try {
      await api.post("/appointments", {
        doctorId: booking._id,
        slot: new Date(slot).toISOString(),
        reason,
      });
      setMsg("Booked!");
      setBooking(null);
      setSlot("");
      setReason("");
    } catch (e: any) {
      setMsg(e?.response?.data?.error ?? "booking failed");
    }
  }

  return (
    <div>
      <h1>Find a doctor</h1>
      <div className="row">
        <input
          placeholder="Specialisation (e.g. Cardiology)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button onClick={load}>Search</button>
      </div>

      <div className="grid">
        {doctors.map((d) => (
          <div key={d._id} className="card">
            <h3>{d.name}</h3>
            <p className="muted">{d.specialisation}</p>
            <p>Fee: ₹{d.consultationFee}</p>
            <p><small>Available: {d.availableDays?.join(", ")}</small></p>
            <button onClick={() => setBooking(d)}>Book</button>
          </div>
        ))}
      </div>

      {booking && (
        <div className="modal">
          <div className="card">
            <h3>Book with {booking.name}</h3>
            <label>Date &amp; time</label>
            <input
              type="datetime-local"
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
            />
            <label>Reason (optional)</label>
            <input value={reason} onChange={(e) => setReason(e.target.value)} />
            {msg && <p className="err">{msg}</p>}
            <div className="row">
              <button onClick={book}>Confirm</button>
              <button onClick={() => setBooking(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      {msg && !booking && <p className="success">{msg}</p>}
    </div>
  );
}
