export default function DoctorCard({ doctor, onBook }) {
  const name = doctor?.User?.name || 'Doctor';
  return (
    <div className="border rounded p-4 space-y-2">
      <div className="text-lg font-semibold">{name}</div>
      <div>{doctor.specialization} • {doctor.hospital}</div>
      <div>Fee: Rs. {doctor.fee}</div>
      <button className="bg-black text-white px-3 py-1 rounded" onClick={()=>onBook(doctor)}>Book</button>
    </div>
  );
}
