import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

export default function OwnerLoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await api.login(form);
      localStorage.setItem("owner_token", data.token);
      navigate("/owner");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="shell min-h-screen grid place-items-center p-6">
      <form onSubmit={submit} className="card w-full max-w-md">
        <span className="badge">Owner panel</span>
        <h1 className="mt-4 text-3xl font-black">Sign in</h1>
        <p className="mt-2 text-slate-600">Manage pricing and captured leads.</p>
        <div className="mt-7 space-y-5">
          <div>
            <label className="label">Username</label>
            <input className="input" value={form.username} onChange={(e) => setForm({...form, username: e.target.value})} />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} />
          </div>
        </div>
        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button className="btn-primary mt-6 w-full" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
