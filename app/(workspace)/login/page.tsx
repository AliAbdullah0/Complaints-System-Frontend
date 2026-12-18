"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Invalid username or password");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Could not reach the server. Is the backend running?");
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <main>
        <form className="pn au" onSubmit={handleSubmit}>
          <div className="brand"><i>R</i>Resolve</div>
          <h1>Log in</h1>
          <label>
            Email or username
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && <p className="err">{error}</p>}
          <button className="w" disabled={loading}>
            {loading ? "Logging in…" : "Log in"}
          </button>
          <div className="demo">
            Demo accounts — Staff: <code>admin / admin123</code>
            <br />
            Student: <code>student1 / student123</code>
          </div>
          <p className="mu">
            New here? <Link href="/signup">Create an account</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
