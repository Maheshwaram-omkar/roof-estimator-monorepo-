export default function LeadTable({ leads }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr><th className="px-4 py-3">Lead</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Estimate</th><th className="px-4 py-3">Answers</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {leads.map((lead) => (
            <tr key={lead._id} className="align-top">
              <td className="px-4 py-4 font-semibold">{lead.name}</td>
              <td className="px-4 py-4 whitespace-nowrap">{lead.phone}</td>
              <td className="px-4 py-4">{lead.email}</td>
              <td className="px-4 py-4 whitespace-nowrap">${lead.estimate_low.toLocaleString()} – ${lead.estimate_high.toLocaleString()}</td>
              <td className="px-4 py-4 min-w-[280px]">
                <pre className="whitespace-pre-wrap text-xs text-slate-600">{JSON.stringify(lead.answers, null, 2)}</pre>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!leads.length && <p className="p-8 text-center text-slate-500">No leads yet.</p>}
    </div>
  );
}
