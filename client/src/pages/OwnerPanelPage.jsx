import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import QuestionEditor from "../components/owner/QuestionEditor";
import LeadTable from "../components/owner/LeadTable";

export default function OwnerPanelPage() {
  const navigate = useNavigate();
  const token = localStorage.getItem("owner_token");
  const [config, setConfig] = useState(null);
  const [leads, setLeads] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return navigate("/owner/login");
    Promise.all([api.getConfig(), api.getLeads(token)])
      .then(([configData, leadData]) => {
        setConfig(configData.config);
        setLeads(leadData.leads);
      })
      .catch((err) => {
        setError(err.message);
        if (err.message.toLowerCase().includes("token")) {
          localStorage.removeItem("owner_token");
          navigate("/owner/login");
        }
      });
  }, [navigate, token]);

  const save = async () => {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const data = await api.updateConfig(token, config);
      setConfig(data.config);
      setMessage(`Saved as configuration version ${data.config.config_version}. The live estimator now uses it.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("owner_token");
    navigate("/owner/login");
  };

  if (!config) return <main className="shell min-h-screen grid place-items-center"><p>Loading owner panel…</p></main>;

  return (
    <main className="shell min-h-screen">
      <header className="bg-slate-950 text-white">
        <div className="container-narrow flex items-center justify-between gap-4 py-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-300">Owner panel</p>
            <h1 className="mt-1 text-2xl font-black">{config.business.name}</h1>
          </div>
          <button className="btn-secondary !bg-transparent !text-white !border-slate-700" onClick={logout}>Sign out</button>
        </div>
      </header>

      <section className="container-narrow py-8 space-y-8">
        {message && <div className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">{message}</div>}
        {error && <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}

        <section className="card">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="badge">Configuration v{config.config_version}</span>
              <h2 className="mt-3 text-2xl font-black">Estimator questions</h2>
              <p className="mt-1 text-slate-600">Edit wording, activate/deactivate questions, and update pricing inputs.</p>
            </div>
            <button className="btn-primary" onClick={save} disabled={saving}>{saving ? "Publishing…" : "Publish changes"}</button>
          </div>

          <div className="mt-7 space-y-4">
            {config.questions.map((question, index) => (
              <QuestionEditor
                key={question.key}
                question={question}
                onChange={(next) => setConfig((prev) => ({ ...prev, questions: prev.questions.map((q, i) => i === index ? next : q) }))}
              />
            ))}
          </div>

          <div className="mt-7 border-t border-slate-200 pt-6">
            <h3 className="font-bold">Estimate modifiers</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <ModifierInput label="Waste factor" value={config.modifiers.waste_factor} step="0.01" onChange={(v) => setConfig({...config, modifiers: {...config.modifiers, waste_factor: v}})} />
              <ModifierInput label="Permit flat fee" value={config.modifiers.permit_flat_fee} step="1" onChange={(v) => setConfig({...config, modifiers: {...config.modifiers, permit_flat_fee: v}})} />
              <ModifierInput label="Range spread %" value={config.modifiers.range_spread_pct} step="1" onChange={(v) => setConfig({...config, modifiers: {...config.modifiers, range_spread_pct: v}})} />
            </div>
          </div>
        </section>

        <section className="card">
          <h2 className="text-2xl font-black">Captured leads</h2>
          <p className="mt-1 mb-6 text-slate-600">{leads.length} lead{leads.length === 1 ? "" : "s"} stored.</p>
          <LeadTable leads={leads} />
        </section>
      </section>
    </main>
  );
}

function ModifierInput({ label, value, step, onChange }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input className="input" type="number" step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
