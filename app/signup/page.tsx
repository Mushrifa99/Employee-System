
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm(current => ({ ...current, [field]: value }));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          password: form.password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Registration failed.");
        return;
      }

      router.push("/login?registered=1");
    } catch {
      setError("Cannot connect to the server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Link href="/" className="brand auth-brand">
        <span className="brand-mark">B</span> BlueHR
      </Link>

      <form className="auth-card" onSubmit={submit}>
        <div className="eyebrow">NEW EMPLOYEE ACCOUNT</div>
        <h1>Create your account</h1>
        <p className="muted">
          Register here. HR approval is required before login.
        </p>

        <label>First name
          <input required maxLength={100}
            value={form.firstName}
            onChange={e => update("firstName", e.target.value)} />
        </label>

        <label>Last name
          <input required maxLength={100}
            value={form.lastName}
            onChange={e => update("lastName", e.target.value)} />
        </label>

        <label>Email address
          <input type="email" required maxLength={190}
            value={form.email}
            onChange={e => update("email", e.target.value)} />
        </label>

        <label>Phone (optional)
          <input type="tel" maxLength={40}
            value={form.phone}
            onChange={e => update("phone", e.target.value)} />
        </label>

        <label>Password (minimum 10 characters)
          <input type="password" required minLength={10} maxLength={128}
            value={form.password}
            onChange={e => update("password", e.target.value)} />
        </label>

        <label>Confirm password
          <input type="password" required minLength={10} maxLength={128}
            value={form.confirmPassword}
            onChange={e => update("confirmPassword", e.target.value)} />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="button primary full" disabled={busy}>
          {busy ? "Registering..." : "Create employee account"}
        </button>

        <p className="small muted">
          Already registered? <Link href="/login">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
