import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '../services/api';
import { Users, Stethoscope, Calendar, Shield, Search, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';

const Card = ({ icon: Icon, label, value }) => (
  <div className="bg-white rounded-xl shadow p-5 flex items-center">
    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mr-4">
      <Icon />
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [tab, setTab] = useState('overview');
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [docVerified, setDocVerified] = useState('');
  const queryClient = useQueryClient();

  const { data: overview } = useQuery(['adminOverview'], async () => {
    const { data } = await api.get('/admin/overview');
    return data.data;
  });

  const { data: users } = useQuery(['adminUsers', q, role], async () => {
    if (tab !== 'users') return null;
    const { data } = await api.get('/admin/users', { params: { q, role, page: 1, limit: 10 } });
    return data;
  });

  const { data: doctors } = useQuery(['adminDoctors', q, docVerified], async () => {
    if (tab !== 'doctors') return null;
    const { data } = await api.get('/admin/doctors', { params: { q, verified: docVerified || undefined, page: 1, limit: 10 } });
    return data;
  });

  const { data: appts } = useQuery(['adminAppts', tab], async () => {
    if (tab !== 'appointments') return null;
    const { data } = await api.get('/admin/appointments', { params: { page: 1, limit: 10 } });
    return data;
  });

  const verifyMutation = useMutation(
    async ({ id, action }) => {
      const path = action === 'verify' ? 'verify' : 'revoke';
      return api.patch(`/admin/doctors/${id}/${path}`);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['adminDoctors']);
      }
    }
  );

  const roleMutation = useMutation(
    async ({ userId, role }) => api.patch(`/admin/users/${userId}/role`, { role }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['adminUsers']);
      }
    }
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600">Manage users, doctors, and appointments</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow p-2 flex space-x-2">
        {['overview','users','doctors','appointments'].map(t => (
          <button
            key={t}
            className={`px-4 py-2 rounded-lg capitalize ${tab===t ? 'bg-blue-600 text-white' : 'hover:bg-gray-100'}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card icon={Users} label="Users" value={overview?.cards.users ?? '—'} />
            <Card icon={Stethoscope} label="Doctors" value={overview?.cards.doctors ?? '—'} />
            <Card icon={Shield} label="Patients" value={overview?.cards.patients ?? '—'} />
            <Card icon={Calendar} label="Appointments" value={overview?.cards.appointments ?? '—'} />
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Appointment Status</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(overview?.statusBreakdown || {}).map(([status, count]) => (
                <div key={status} className="p-4 border rounded-lg">
                  <p className="text-sm text-gray-500 capitalize">{status}</p>
                  <p className="text-2xl font-semibold">{count}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                value={q}
                onChange={e=>setQ(e.target.value)}
                placeholder="Search users..."
                className="w-full pl-10 pr-3 py-2 border rounded-lg"
              />
            </div>
            <select value={role} onChange={e=>setRole(e.target.value)} className="border rounded-lg px-3 py-2">
              <option value="">All roles</option>
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
              <option value="admin">Admin</option>
            </select>
            <button onClick={()=>{setQ('');setRole('');}} className="px-3 py-2 border rounded-lg flex items-center">
              <RefreshCw size={16} className="mr-1" /> Reset
            </button>
          </div>

          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="text-left bg-gray-50">
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Role</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {users?.data?.map(u => (
                  <tr key={u.user_id} className="border-t">
                    <td className="p-3">{u.name}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">{u.phone || '—'}</td>
                    <td className="p-3 capitalize">
                      <select
                        defaultValue={u.role}
                        className="border rounded px-2 py-1"
                        onChange={(e)=>roleMutation.mutate({ userId: u.user_id, role: e.target.value })}
                      >
                        <option value="patient">patient</option>
                        <option value="doctor">doctor</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="p-3 text-right text-sm text-gray-500">
                      ID: {u.user_id}
                    </td>
                  </tr>
                ))}
                {!users?.data?.length && (
                  <tr><td className="p-6 text-center text-gray-500" colSpan={5}>No users</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'doctors' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                value={q}
                onChange={e=>setQ(e.target.value)}
                placeholder="Search doctors..."
                className="w-full pl-10 pr-3 py-2 border rounded-lg"
              />
            </div>
            <select value={docVerified} onChange={e=>setDocVerified(e.target.value)} className="border rounded-lg px-3 py-2">
              <option value="">All</option>
              <option value="true">Verified</option>
              <option value="false">Unverified</option>
            </select>
            <button onClick={()=>{setQ('');setDocVerified('');}} className="px-3 py-2 border rounded-lg flex items-center">
              <RefreshCw size={16} className="mr-1" /> Reset
            </button>
          </div>

          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="text-left bg-gray-50">
                  <th className="p-3">Doctor</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Specialization</th>
                  <th className="p-3">Hospital</th>
                  <th className="p-3">Verified</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {doctors?.data?.map(d => (
                  <tr key={d.doctor_id} className="border-t">
                    <td className="p-3">{d.User?.name}</td>
                    <td className="p-3">{d.User?.email}</td>
                    <td className="p-3">{d.specialization || '—'}</td>
                    <td className="p-3">{d.hospital || '—'}</td>
                    <td className="p-3">
                      {d.is_verified ? (
                        <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">Verified</span>
                      ) : (
                        <span className="px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-700">Pending</span>
                      )}
                    </td>
                    <td className="p-3">
                      {d.is_verified ? (
                        <button
                          onClick={()=>verifyMutation.mutate({ id: d.doctor_id, action: 'revoke' })}
                          className="inline-flex items-center px-3 py-1 rounded bg-red-600 text-white text-sm hover:bg-red-700"
                        >
                          <XCircle size={16} className="mr-1" /> Revoke
                        </button>
                      ) : (
                        <button
                          onClick={()=>verifyMutation.mutate({ id: d.doctor_id, action: 'verify' })}
                          className="inline-flex items-center px-3 py-1 rounded bg-green-600 text-white text-sm hover:bg-green-700"
                        >
                          <CheckCircle2 size={16} className="mr-1" /> Verify
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {!doctors?.data?.length && (
                  <tr><td className="p-6 text-center text-gray-500" colSpan={6}>No doctors</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'appointments' && (
        <div className="bg-white rounded-xl shadow overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="text-left bg-gray-50">
                <th className="p-3">Date</th>
                <th className="p-3">Time</th>
                <th className="p-3">Doctor</th>
                <th className="p-3">Patient</th>
                <th className="p-3">Status</th>
                <th className="p-3">Type</th>
              </tr>
            </thead>
            <tbody>
              {appts?.data?.map(a => (
                <tr key={a.appointment_id} className="border-t">
                  <td className="p-3">{a.appointment_date}</td>
                  <td className="p-3">{String(a.appointment_time).slice(0,5)}</td>
                  <td className="p-3">{a.Doctor?.User?.name}</td>
                  <td className="p-3">{a.Patient?.User?.name}</td>
                  <td className="p-3 capitalize">{a.status}</td>
                  <td className="p-3">{a.consultation_type}</td>
                </tr>
              ))}
              {!appts?.data?.length && (
                <tr><td className="p-6 text-center text-gray-500" colSpan={6}>No appointments</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
