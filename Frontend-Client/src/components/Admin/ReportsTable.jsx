export default function ReportsTable({ rows = [] }) {
  if (!rows.length) return <div>No data.</div>;
  return (
    <table className="w-full border">
      <thead>
        <tr className="bg-gray-100">
          {Object.keys(rows[0]).map(k=> <th key={k} className="text-left p-2 border">{k}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((r,i)=>(
          <tr key={i}>
            {Object.values(r).map((v,j)=><td key={j} className="p-2 border">{String(v)}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
