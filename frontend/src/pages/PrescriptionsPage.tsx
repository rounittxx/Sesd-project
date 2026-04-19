import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Prescription } from "../types";

export default function PrescriptionsPage() {
  const [items, setItems] = useState<Prescription[]>([]);

  useEffect(() => {
    api.get("/prescriptions/mine").then((r) => setItems(r.data));
  }, []);

  return (
    <div>
      <h1>My prescriptions</h1>
      <div className="grid">
        {items.map((p) => (
          <div key={p._id} className="card">
            <h3>{new Date(p.issuedAt).toLocaleDateString()}</h3>
            <p><b>Medicines:</b> {p.medicines.join(", ")}</p>
            {p.notes && <p><b>Notes:</b> {p.notes}</p>}
          </div>
        ))}
        {items.length === 0 && <p className="muted">No prescriptions yet.</p>}
      </div>
    </div>
  );
}
