export default function AvailabilityCalendar({ availability = {} }) {
  // availability is JSON like { "Mon": ["09:00","10:00"], ... }
  const days = Object.keys(availability);
  if (!days.length) return <div>No availability set.</div>;
  return (
    <div className="grid grid-cols-2 gap-3">
      {days.map(d => (
        <div key={d} className="border rounded p-2">
          <div className="font-semibold mb-1">{d}</div>
          <div className="flex flex-wrap gap-2">
            {availability[d].map(t => <span key={t} className="border px-2 py-1 rounded text-sm">{t}</span>)}
          </div>
        </div>
      ))}
    </div>
  );
}
