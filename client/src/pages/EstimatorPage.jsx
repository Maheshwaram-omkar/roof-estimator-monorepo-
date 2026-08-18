import { useEffect, useState } from "react";
import { api } from "../services/api";
import EstimatorWizard from "../components/estimator/EstimatorWizard";

export default function EstimatorPage() {
  const [config, setConfig] = useState(null);
  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getConfig()
      .then((data) => setConfig(data.config))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const submit = async (payload) => {
    setSubmitting(true);
    setError("");
    try {
      const data = await api.submitLead(payload);
      setEstimate(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} />;
  if (estimate) return <EstimateResult estimate={estimate} business={config.business} />;

  return (
    <main className="shell">
      <header className="bg-slate-950 text-white">
        <div className="container-narrow py-7">
          <p className="text-sm font-bold uppercase tracking-widest text-amber-300">{config.business.region}</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">{config.business.name}</h1>
          <p className="mt-3 max-w-2xl text-slate-300">Get a fast, ballpark roof replacement estimate in a few steps.</p>
        </div>
      </header>
      <section className="container-narrow py-8 sm:py-12">
        <EstimatorWizard config={config} onSubmit={submit} loading={submitting} />
        {error && <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        <p className="mt-5 text-center text-xs text-slate-500">Estimate is a planning range, not a binding quote.</p>
      </section>
    </main>
  );
}

function EstimateResult({ estimate, business }) {
  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: business.currency,
    maximumFractionDigits: 0
  });
  return (
    <main className="shell min-h-screen">
      <div className="container-narrow py-10">
        <div className="card text-center">
          <span className="badge">Estimate ready</span>
          <h1 className="mt-5 text-3xl font-black text-slate-900">Your roof project range</h1>
          <div className="my-8 rounded-2xl bg-slate-950 px-6 py-8 text-white">
            <p className="text-sm uppercase tracking-widest text-slate-400">Estimated range</p>
            <p className="mt-2 text-4xl font-black sm:text-5xl">
              {money.format(estimate.estimate_low)} – {money.format(estimate.estimate_high)}
            </p>
          </div>
          <p className="mx-auto max-w-xl text-slate-600">
            Thanks, {estimate.name}. Your estimate and project details have been saved for the Northline team.
          </p>
          <button className="btn-primary mt-7" onClick={() => window.location.reload()}>Start another estimate</button>
        </div>
      </div>
    </main>
  );
}

function Loading() {
  return <main className="shell min-h-screen grid place-items-center"><p className="text-slate-600">Loading estimator…</p></main>;
}

function ErrorState({ message }) {
  return <main className="shell min-h-screen grid place-items-center p-6"><div className="card max-w-lg text-center"><h1 className="text-2xl font-bold">Estimator unavailable</h1><p className="mt-3 text-slate-600">{message}</p></div></main>;
}
