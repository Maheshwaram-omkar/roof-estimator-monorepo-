export default function QuestionEditor({ question, onChange }) {
  const update = (patch) => onChange({ ...question, ...patch });
  const updateOption = (index, patch) => {
    const options = question.options.map((option, i) => i === index ? { ...option, ...patch } : option);
    update({ options });
  };

  return (
    <div className="rounded-2xl border border-slate-200 p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <div>
          <label className="label">Question label</label>
          <input className="input" value={question.label} onChange={(e) => update({ label: e.target.value })} />
        </div>
        <label className="flex items-center gap-3 pt-7 text-sm font-semibold">
          <input type="checkbox" checked={question.active} onChange={(e) => update({ active: e.target.checked })} />
          Active
        </label>
      </div>

      {question.type === "number" && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Minimum</label>
            <input className="input" type="number" value={question.min ?? ""} onChange={(e) => update({ min: Number(e.target.value) })} />
          </div>
          <div>
            <label className="label">Maximum</label>
            <input className="input" type="number" value={question.max ?? ""} onChange={(e) => update({ max: Number(e.target.value) })} />
          </div>
        </div>
      )}

      {question.type === "select" && (
        <div className="mt-5">
          <h3 className="font-bold">Options & rates</h3>
          <div className="mt-3 space-y-3">
            {question.options.map((option, index) => (
              <div key={option.value} className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-[1fr_1fr_140px]">
                <input className="input" value={option.label} onChange={(e) => updateOption(index, { label: e.target.value })} />
                <input className="input" value={option.value} onChange={(e) => updateOption(index, { value: e.target.value })} />
                <RateFields question={question} option={option} onChange={(patch) => updateOption(index, patch)} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function RateFields({ question, option, onChange }) {
  if (question.key === "material") {
    return <input className="input" type="number" step="0.01" value={option.rate_per_sqft ?? 0} onChange={(e) => onChange({ rate_per_sqft: Number(e.target.value) })} aria-label="Rate per square foot" />;
  }
  if (question.key === "layers") {
    return <input className="input" type="number" step="0.01" value={option.tear_off_per_sqft ?? 0} onChange={(e) => onChange({ tear_off_per_sqft: Number(e.target.value) })} aria-label="Tear-off rate" />;
  }
  return <input className="input" type="number" step="0.01" value={option.multiplier ?? 1} onChange={(e) => onChange({ multiplier: Number(e.target.value) })} aria-label="Multiplier" />;
}
