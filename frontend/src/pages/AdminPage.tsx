import { FormEvent, useEffect, useState } from "react";
import { api } from "../api/client";

interface Stats {
  users: { patients: number; doctors: number };
  appointments: {
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  revenue: number;
}

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [strategy, setStrategy] = useState("consultation");
  const [msg, setMsg] = useState("");
  const [newDoc, setNewDoc] = useState({
    name: "",
    email: "",
    password: "",
    specialisation: "",
    consultationFee: 500,
  });

  async function refresh() {
    const r = await api.get("/admin/dashboard");
    setStats(r.data);
  }

  useEffect(() => { refresh(); }, []);

  async function setStrat(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    await api.post("/bills/strategy", { kind: strategy });
    setMsg(`Active billing strategy: ${strategy}`);
  }

  async function addDoctor(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/auth/admin/create", { ...newDoc, role: "doctor" });
      setMsg("Doctor added");
      setNewDoc({ name: "", email: "", password: "", specialisation: "", consultationFee: 500 });
      refresh();
    } catch (e: any) {
      setMsg(e?.response?.data?.error ?? "failed");
    }
  }

  return (
    <div>
      <h1>Admin dashboard</h1>
      {msg && <p className="success">{msg}</p>}

      {stats && (
        <div className="grid">
          <div className="card"><h3>Patients</h3><p>{stats.users.patients}</p></div>
          <div className="card"><h3>Doctors</h3><p>{stats.users.doctors}</p></div>
          <div className="card"><h3>Appts (confirmed / completed)</h3><p>{stats.appointments.confirmed} / {stats.appointments.completed}</p></div>
          <div className="card"><h3>Revenue (paid)</h3><p>₹{stats.revenue}</p></div>
        </div>
      )}

      <div className="grid">
        <form onSubmit={setStrat} className="card">
          <h3>Set billing strategy</h3>
          <select value={strategy} onChange={(e) => setStrategy(e.target.value)}>
            <option value="consultation">Consultation (full fee)</option>
            <option value="followUp">Follow-up (50%)</option>
            <option value="insurance">Insurance (20% patient)</option>
          </select>
          <button>Apply</button>
        </form>

        <form onSubmit={addDoctor} className="card">
          <h3>Add a doctor</h3>
          <input placeholder="Name" value={newDoc.name} onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })} required />
          <input type="email" placeholder="Email" value={newDoc.email} onChange={(e) => setNewDoc({ ...newDoc, email: e.target.value })} required />
          <input type="password" placeholder="Temp password" value={newDoc.password} onChange={(e) => setNewDoc({ ...newDoc, password: e.target.value })} required minLength={6} />
          <input placeholder="Specialisation" value={newDoc.specialisation} onChange={(e) => setNewDoc({ ...newDoc, specialisation: e.target.value })} required />
          <input type="number" placeholder="Consultation fee" value={newDoc.consultationFee} onChange={(e) => setNewDoc({ ...newDoc, consultationFee: Number(e.target.value) })} required />
          <button>Create</button>
        </form>
      </div>
    </div>
  );
}
