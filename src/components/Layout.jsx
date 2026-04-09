import React from 'react';
import { Outlet, Navigate, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { LogOut, User } from 'lucide-react';

export default function Layout({ allowedRoles }) {
  const { currentUser, logout } = useAppContext();
  const navigate = useNavigate();

  if (!currentUser) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/login" replace />; // or unauthorized page
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-[#003399] font-bold text-xl tracking-tight">EPSON</span>
            <span className="text-gray-500 text-sm pl-2 border-l border-gray-300">Goods Verification</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
              <User size={16} />
              <span className="font-medium">{currentUser.name}</span>
              <span className="uppercase text-xs font-bold text-[#003399] ml-1">({currentUser.role})</span>
            </div>
            <button 
              onClick={handleLogout}
              className="text-gray-500 hover:text-red-600 transition p-2 rounded-md hover:bg-red-50"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Outlet />
      </main>
    </div>
  );
}
