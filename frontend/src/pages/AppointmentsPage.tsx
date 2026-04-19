import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Appointment, User } from "../types";
import { useAuth } from "../context/AuthContext";

export default function AppointmentsPage() {
  const { user } = useAuth();
  const [list, setList] = useState<Appointment[]>([]);
  const [meds, setMeds] = useState("");
  const [notes, setNotes] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [err, setErr] = useState("");

  async function load() {
    const r = await api.get("/appointments/mine");
    setList(r.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function cancel(id: string) {
    setErr("");
    try {
      await api.patch(`/appointments/${id}/cancel`);
      load();
    } catch (e: any) {
      setErr(e?.response?.data?.error ?? "cancel failed");
    }
  }

  async function complete(id: string) {
    setErr("");
    try {
      await api.patch(`/appointments/${id}/complete`);
      setSelected(id); // open the prescription form
      load();
    } catch (e: any) {
      setErr(e?.response?.data?.error ?? "complete failed");
    }
  }

  async function submitPrescription() {
    if (!selected) return;
    setErr("");
    try {
      await api.post("/prescriptions", {
        appointmentId: selected,
        medicines: meds.split(",").map((m) => m.trim()).filter(Boolean),
        notes,
      });
      setSelected(null);
      setMeds("");
      setNotes("");
      load();
    } catch (e: any) {
      setErr(e?.response?.data?.error ?? "failed");
    }
  }

  function other(a: Appointment): string {
    if (user?.role === "patient") {
      const d = a.doctorId as User;
      return typeof d === "object" ? `${d.name} — ${d.specialisation ?? ""}` : String(d);
    }
    const p = a.patientId as User;
    return typeof p === "object" ? p.name : String(p);
  }

  return (
    <div>
      <h1>
        {user?.role === "doctor" ? "Your appointments" : "My appointments"}
      </h1>
      {err && <p className="err">{err}</p>}
      <div className="grid">
        {list.map((a) => (
          <div key={a._id} className="card">
            <h3>{other(a)}</h3>
            <p>{new Date(a.slot).toLocaleString()}</p>
            <p className="muted">Status: {a.status}</p>
            {a.reason && <p><small>{a.reason}</small></p>}
            <div className="row">
              {a.status !== "COMPLETED" && a.status !== "CANCELLED" && (
                <button onClick={() => cancel(a._id)}>Cancel</button>
              )}
              {user?.role === "doctor" && a.status === "CONFIRMED" && (
                <button onClick={() => complete(a._id)}>Mark completed</button>
              )}
              {user?.role === "doctor" && a.status === "COMPLETED" && (
                <button onClick={() => setSelected(a._id)}>Add prescription</button>
              )}
            </div>
          </div>
        ))}
        {list.length === 0 && <p className="muted">No appointments yet.</p>}
      </div>

      {selected && (
        <div className="modal">
          <div className="card">
            <h3>Write prescription</h3>
            <label>Medicines (comma-separated)</label>
            <input value={meds} onChange={(e) => setMeds(e.target.value)} />
            <label>Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
            <div className="row">
              <button onClick={submitPrescription}>Save</button>
              <button onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
