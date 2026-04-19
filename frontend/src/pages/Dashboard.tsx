import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";

interface InboxItem { message: string; at: string; }

// Simple landing page after login. Shows a short welcome + recent inbox entries.
export default function Dashboard() {
  const { user } = useAuth();
  const [inbox, setInbox] = useState<InboxItem[]>([]);

  useEffect(() => {
    api.get("/admin/inbox").then((r) => setInbox(r.data)).catch(() => {});
  }, []);

  return (
    <div>
      <h1>Hello, {user?.name}</h1>
      <p className="muted">Role: {user?.role}</p>

      <div className="grid">
        {user?.role === "patient" && (
          <div className="card">
            <h3>Quick actions</h3>
            <ul>
              <li><a href="/doctors">Find a doctor</a></li>
              <li><a href="/appointments">See my appointments</a></li>
              <li><a href="/bills">My bills</a></li>
              <li><a href="/prescriptions">My prescriptions</a></li>
            </ul>
          </div>
        )}
        {user?.role === "doctor" && (
          <div className="card">
            <h3>Doctor tools</h3>
            <ul>
              <li><a href="/appointments">Today's schedule</a></li>
            </ul>
          </div>
        )}
        {user?.role === "admin" && (
          <div className="card">
            <h3>Admin tools</h3>
            <ul>
              <li><a href="/admin">Admin dashboard</a></li>
            </ul>
          </div>
        )}

        <div className="card">
          <h3>Recent activity</h3>
          {inbox.length === 0 && <p className="muted">Nothing here yet.</p>}
          <ul>
            {inbox.map((i, idx) => (
              <li key={idx}>
                <small>{new Date(i.at).toLocaleString()}</small>
                <div>{i.message}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
