
"use client";

import { useCallback, useEffect, useState } from "react";

type Registration = {
  userId: number;
  email: string;
  registeredAt: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
  phone: string | null;
};

export default function RegistrationsPage() {
  const [items, setItems] = useState<Registration[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/registrations", {
        cache: "no-store"
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Unable to load registrations.");
        return;
      }

      setItems(data.registrations || []);
      setError("");
    } catch {
      setError("Cannot connect to server.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function review(
    userId: number,
    decision: "approved" | "rejected"
  ) {
    setBusy(userId);
    setError("");

    try {
      const response = await fetch("/api/registrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, decision })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Approval failed.");
        return;
      }

      await load();

    } catch {
      setError("Cannot connect to server.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <main className="simple-page">
      <a href="/dashboard" className="back">
        ← Back to dashboard
      </a>

      <div className="page-heading">
        <div>
          <div className="eyebrow">PEOPLE OPERATIONS</div>
          <h1>Employee registrations</h1>
          <p className="muted">
            Review and approve new employee accounts.
          </p>
        </div>

        <button className="button ghost" onClick={() => void load()}>
          Refresh
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      <section className="panel table-panel">
        {items.length === 0 ? (
          <p className="empty">No pending registrations.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {items.map(item => (
                <tr key={item.userId}>
                  <td>
                    {item.firstName} {item.lastName}
                    <small>{item.employeeCode}</small>
                  </td>

                  <td>{item.email}</td>
                  <td>{item.phone || "—"}</td>

                  <td>
                    {new Date(item.registeredAt).toLocaleDateString()}
                  </td>

                  <td>
                    <button
                      className="button primary"
                      disabled={busy === item.userId}
                      onClick={() =>
                        void review(item.userId, "approved")
                      }
                    >
                      Approve
                    </button>

                    <button
                      className="button ghost"
                      disabled={busy === item.userId}
                      onClick={() =>
                        void review(item.userId, "rejected")
                      }
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
