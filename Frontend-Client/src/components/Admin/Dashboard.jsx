export default function AdminDashboard({ kpis }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[
        { label: 'Users', value: kpis?.users || 0 },
        { label: 'Doctors', value: kpis?.doctors || 0 },
        { label: 'Patients', value: kpis?.patients || 0 },
        { label: 'Appointments', value: kpis?.appointments || 0 },
        { label: 'Revenue (Rs.)', value: kpis?.revenue || 0 }
      ].map((c,i)=>(
        <div key={i} className="border rounded p-4 text-center">
          <div className="text-sm text-gray-500">{c.label}</div>
          <div className="text-2xl font-bold">{c.value}</div>
        </div>
      ))}
    </div>
  );
}
