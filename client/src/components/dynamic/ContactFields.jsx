export default function ContactFields({ fields = [], values, errors, onChange }) {
  return (
    <div className="space-y-4">
      {fields.map((field) => (
        <div key={field.key}>
          <label className="label" htmlFor={field.key}>{field.label}</label>
          <input
            id={field.key}
            className={`input ${errors[field.key] ? "border-red-400" : ""}`}
            type={field.type || "text"}
            value={values[field.key] ?? ""}
            onChange={(event) => onChange(field.key, event.target.value)}
            required={field.required}
          />
          {errors[field.key] && <p className="mt-2 text-sm text-red-600">{errors[field.key]}</p>}
        </div>
      ))}
    </div>
  );
}
