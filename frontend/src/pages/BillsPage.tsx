import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Bill } from "../types";

export default function BillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);

  async function load() {
    const r = await api.get("/bills/mine");
    setBills(r.data);
  }
  useEffect(() => { load(); }, []);

  async function pay(id: string) {
    await api.patch(`/bills/${id}/pay`);
    load();
  }

  return (
    <div>
      <h1>My bills</h1>
      <div className="grid">
        {bills.map((b) => (
          <div key={b._id} className="card">
            <h3>{b.currency} {b.amount}</h3>
            <p className="muted">Strategy: {b.strategy}</p>
            <p>Issued: {new Date(b.issuedAt).toLocaleString()}</p>
            <p>Status: {b.paid ? "Paid" : "Unpaid"}</p>
            {!b.paid && <button onClick={() => pay(b._id)}>Pay now</button>}
          </div>
        ))}
        {bills.length === 0 && <p className="muted">No bills yet.</p>}
      </div>
    </div>
  );
}
