export default function SelectInput({ question, value, onChange, error }) {
  return (
    <div>
      <label className="label" htmlFor={question.key}>{question.label}</label>
      <select
        id={question.key}
        className={`input ${error ? "border-red-400" : ""}`}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        required={question.required}
      >
        <option value="">Select an option</option>
        {question.options?.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
