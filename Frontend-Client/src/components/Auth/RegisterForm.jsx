import { useState } from 'react';

export default function RegisterForm({ onSubmit, loading }) {
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'Patient' });
  return (
    <form onSubmit={(e)=>{e.preventDefault(); onSubmit(form);}} className="space-y-3">
      <input className="border p-2 w-full" placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
      <input className="border p-2 w-full" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
      <input className="border p-2 w-full" placeholder="Password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
      <select className="border p-2 w-full" value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
        <option>Patient</option>
        <option>Doctor</option>
      </select>
      <button className="bg-black text-white px-4 py-2 rounded" disabled={loading}>{loading?'Creating...':'Create account'}</button>
    </form>
  );
}
