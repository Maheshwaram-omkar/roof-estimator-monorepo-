export default function NumberInput({ question, value, onChange, error }) {
  return (
    <div>
      <label className="label" htmlFor={question.key}>{question.label}</label>
      <div className="relative">
        <input
          id={question.key}
          className={`input pr-20 ${error ? "border-red-400" : ""}`}
          type="number"
          min={question.min}
          max={question.max}
          step="1"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
          required={question.required}
          inputMode="numeric"
        />
        {question.unit && (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-500">
            {question.unit}
          </span>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {(question.min || question.max) && (
        <p className="mt-2 text-xs text-slate-500">
          {question.min ? `Minimum ${question.min.toLocaleString()}` : ""}
          {question.min && question.max ? " · " : ""}
          {question.max ? `Maximum ${question.max.toLocaleString()}` : ""}
        </p>
      )}
    </div>
  );
}
