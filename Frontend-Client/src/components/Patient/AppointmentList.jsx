export default function AppointmentList({ items = [] }) {
  if (!items.length) return <div className="text-gray-500">No appointments.</div>;
  return (
    <div className="space-y-3">
      {items.map(a => (
        <div key={a.id} className="border rounded p-3">
          <div className="font-semibold">{a?.Doctor?.User?.name}</div>
          <div>{a.date} @ {a.time} • {a.status}</div>
        </div>
      ))}
    </div>
  );
}
