import { useState } from 'react';

export default function LoginForm({ onSubmit, loading }) {
  const [email, setEmail] = useState(''); 
  const [password, setPassword] = useState('');
  return (
    <form onSubmit={(e)=>{e.preventDefault(); onSubmit({email,password});}} className="space-y-3">
      <input className="border p-2 w-full" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input className="border p-2 w-full" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button className="bg-black text-white px-4 py-2 rounded" disabled={loading}>{loading?'Logging in...':'Login'}</button>
    </form>
  );
}
