import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';

export default function AuthPage() {
  const { login } = useAppContext();
  const navigate = useNavigate();
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    if (id !== password) {
      setError('Password must be the same as User ID for this dummy.');
      return;
    }
    const user = login(id);
    if (!user) {
      setError('Invalid ID. Use vd-01, sc-01, mg-01, ad-01');
      return;
    }
    if (user.role === 'vendor') navigate('/vendor');
    if (user.role === 'scanner') navigate('/scanner');
    if (user.role === 'manager') navigate('/manager');
    if (user.role === 'admin') navigate('/admin');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm border-t-4 border-[#003399]">
        <div className="flex items-center justify-center mb-6 text-[#003399]">
          <LogIn size={40} />
        </div>
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Epson VerSys</h2>
        <p className="text-center text-gray-500 mb-6">Login to continue</p>
        
        {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">{error}</div>}
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">User ID</label>
            <input 
              className="mt-1 w-full border border-gray-300 rounded-md p-2 focus:ring-[#003399] focus:border-[#003399] outline-none" 
              value={id} 
              onChange={e => setId(e.target.value)}
              placeholder="e.g., vd-01"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input 
              type="password"
              className="mt-1 w-full border border-gray-300 rounded-md p-2 focus:ring-[#003399] focus:border-[#003399] outline-none" 
              value={password} 
              onChange={e => setPassword(e.target.value)}
              placeholder="Same as User ID"
            />
          </div>
          <button className="w-full bg-[#003399] text-white p-2 rounded-md hover:bg-blue-800 transition">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
