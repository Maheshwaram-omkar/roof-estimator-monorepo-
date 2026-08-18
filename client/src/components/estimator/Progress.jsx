export default function Progress({ current, total }) {
  const percent = Math.round((current / total) * 100);
  return (
    <div className="mb-6">
      <div className="mb-2 flex justify-between text-xs font-semibold text-slate-500">
        <span>Step {current} of {total}</span>
        <span>{percent}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
