import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Public signup = patient. Doctors and admins are created from the admin panel.
export default function SignupPage() {
  const { signup } = useAuth();
  const nav = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    bloodGroup: "",
    dob: "",
    address: "",
  });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  function set<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await signup({ ...form, role: "patient" });
      nav("/dashboard");
    } catch (e: any) {
      setErr(e?.response?.data?.error ?? "signup failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <h2>Patient signup</h2>
      <form onSubmit={submit}>
        <label>Name</label>
        <input value={form.name} onChange={(e) => set("name", e.target.value)} required />
        <label>Email</label>
        <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
        <label>Password</label>
        <input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} required minLength={6} />
        <label>Phone</label>
        <input value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        <label>Blood group</label>
        <input value={form.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)} placeholder="e.g. O+" />
        <label>Date of birth</label>
        <input type="date" value={form.dob} onChange={(e) => set("dob", e.target.value)} />
        <label>Address</label>
        <input value={form.address} onChange={(e) => set("address", e.target.value)} />
        {err && <p className="err">{err}</p>}
        <button disabled={busy}>{busy ? "..." : "Create account"}</button>
      </form>
    </div>
  );
}
