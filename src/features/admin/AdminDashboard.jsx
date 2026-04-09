import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import {
  Shield, Users, Activity, Package, AlertTriangle,
  CheckCircle2, XCircle, Server, TrendingUp, UserCheck, Clock
} from 'lucide-react';

const formatDate = (isoString) => {
  if (!isoString) return '-';
  return new Date(isoString).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const RoleBadge = ({ role }) => {
  const map = {
    vendor:  { cls: 'bg-blue-100 text-blue-800 border-blue-200',   label: 'VENDOR' },
    scanner: { cls: 'bg-purple-100 text-purple-800 border-purple-200', label: 'SCANNER' },
    manager: { cls: 'bg-orange-100 text-orange-800 border-orange-200', label: 'MANAGER' },
    admin:   { cls: 'bg-red-100 text-red-800 border-red-200',       label: 'ADMIN' },
  };
  const s = map[role] ?? { cls: 'bg-gray-100 text-gray-600 border-gray-200', label: role?.toUpperCase() };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold border ${s.cls}`}>
      {s.label}
    </span>
  );
};

const ActionBadge = ({ action }) => {
  if (action === 'approve') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">
      <CheckCircle2 size={10} /> APPROVED
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
      <XCircle size={10} /> REJECTED
    </span>
  );
};

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className={`bg-white p-5 rounded-xl shadow-sm border border-gray-200 border-t-4 ${color}`}>
    <div className="flex items-center justify-between mb-2">
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <Icon size={18} className="text-gray-400" />
    </div>
    <div className="flex items-baseline gap-2">
      <span className="text-3xl font-bold text-gray-800">{value}</span>
      {sub && <span className="text-xs text-gray-400">{sub}</span>}
    </div>
  </div>
);

export default function AdminDashboard() {
  const { users, tabel_actions, tabel_outbound, tabel_discrepancy, tabel_inbound, currentUser } = useAppContext();
  const [activeTab, setActiveTab] = useState('users');

  const allItems = tabel_outbound.flatMap(s => s.items ?? []);
  const verifiedItems = allItems.filter(i => i.status === 'verified').length;
  const discrepancyItems = allItems.filter(i => i.status === 'discrepancy').length;
  const discrepancyRate = allItems.length > 0
    ? ((discrepancyItems / allItems.length) * 100).toFixed(1)
    : '0.0';

  const tabs = [
    { id: 'users',   label: 'System Users',  count: users.length },
    { id: 'audit',   label: 'Audit Log',     count: tabel_actions.length },
    { id: 'health',  label: 'System Health', count: null },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Shield className="text-[#003399]" /> Admin & Audit Portal
          </h1>
          <p className="text-sm text-gray-500 mt-1">System administration and full audit access. Logged in as: <span className="font-semibold text-[#003399]">{currentUser?.id}</span></p>
        </div>
        <div className="text-xs text-gray-400 bg-gray-50 px-3 py-2 rounded-lg border">
          {new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users}         label="Registered Users"     value={users.length}            color="border-t-[#003399]" />
        <StatCard icon={Package}       label="Total Shipments"      value={tabel_outbound.length}   color="border-t-blue-400" />
        <StatCard icon={AlertTriangle} label="Discrepancy Rate"     value={`${discrepancyRate}%`}   color="border-t-orange-500" sub="of scanned items" />
        <StatCard icon={Activity}      label="Audit Log Entries"    value={tabel_actions.length}    color="border-t-purple-500" />
      </div>

      {/* Tab Panel */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="flex border-b border-gray-200">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-medium transition border-b-2 -mb-px ${
                activeTab === tab.id
                  ? 'border-[#003399] text-[#003399] bg-blue-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab.label}
              {tab.count !== null && (
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  activeTab === tab.id ? 'bg-[#003399] text-white' : 'bg-gray-100 text-gray-600'
                }`}>{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        <div className="p-6">

          {/* ── TAB 1: System Users ── */}
          {activeTab === 'users' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wide">
                    <th className="pb-3 px-3">User ID</th>
                    <th className="pb-3 px-3">Full Name</th>
                    <th className="pb-3 px-3">Role</th>
                    <th className="pb-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-3 font-mono text-gray-500 text-xs">{u.id}</td>
                      <td className="py-4 px-3 font-semibold text-gray-800 flex items-center gap-2 mt-0">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#003399] to-blue-400 flex items-center justify-center text-white text-xs font-bold">
                          {u.name[0]}
                        </div>
                        {u.name}
                      </td>
                      <td className="py-4 px-3"><RoleBadge role={u.role} /></td>
                      <td className="py-4 px-3">
                        <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block"></span> Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ── TAB 2: Audit Log ── */}
          {activeTab === 'audit' && (
            <>
              {tabel_actions.length === 0 ? (
                <div className="py-16 text-center">
                  <Activity size={48} className="mx-auto text-gray-300 mb-4" />
                  <h3 className="font-semibold text-gray-600">No Audit Entries Yet</h3>
                  <p className="text-sm text-gray-400 mt-1">Manager actions will appear here once discrepancies are resolved.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wide">
                        <th className="pb-3 px-2">Action ID</th>
                        <th className="pb-3 px-2">Manager</th>
                        <th className="pb-3 px-2">Product</th>
                        <th className="pb-3 px-2">Shipment</th>
                        <th className="pb-3 px-2 text-center">Decision</th>
                        <th className="pb-3 px-2">Date & Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tabel_actions.map(act => (
                        <tr key={act.action_id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-2 font-mono text-xs text-gray-400">{act.action_id}</td>
                          <td className="py-3 px-2">
                            <span className="font-mono text-xs bg-orange-50 text-orange-800 px-2 py-0.5 rounded border border-orange-200">{act.manager_id}</span>
                          </td>
                          <td className="py-3 px-2 font-semibold text-gray-800">{act.product_name ?? '—'}</td>
                          <td className="py-3 px-2 font-mono text-xs text-[#003399]">
                            {tabel_discrepancy.find(d => d.discrepancy_id === act.discrepancy_id)?.shipment_id ?? act.discrepancy_id}
                          </td>
                          <td className="py-3 px-2 text-center">
                            <ActionBadge action={act.action} />
                          </td>
                          <td className="py-3 px-2 text-[10px] text-gray-500 font-medium">
                            {formatDate(act.action_date)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* ── TAB 3: System Health ── */}
          {activeTab === 'health' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Verification Breakdown */}
                <div className="border border-gray-200 rounded-xl p-5">
                  <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
                    <TrendingUp size={16} className="text-[#003399]" /> Verification Breakdown
                  </h3>
                  <div className="space-y-3">
                    {[
                      { label: 'Items Matched (Verified)', value: verifiedItems, color: 'bg-green-500' },
                      { label: 'Items with Discrepancy', value: discrepancyItems, color: 'bg-red-500' },
                      { label: 'Items Pending Scan', value: allItems.filter(i => i.status === 'pending').length, color: 'bg-yellow-400' },
                    ].map(item => (
                      <div key={item.label}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{item.label}</span>
                          <span className="font-bold text-gray-800">{item.value}</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${item.color} transition-all`}
                            style={{ width: allItems.length > 0 ? `${(item.value / allItems.length) * 100}%` : '0%' }}
                          />
                        </div>
                      </div>
                    ))}
                    <p className="text-xs text-gray-400 pt-1">Total scanned items: {allItems.length}</p>
                  </div>
                </div>

                {/* Inbound Summary */}
                <div className="border border-gray-200 rounded-xl p-5">
                  <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
                    <Server size={16} className="text-[#003399]" /> Inbound Storage Summary
                  </h3>
                  {tabel_inbound.length === 0 ? (
                    <p className="text-sm text-gray-400">No items have been received into storage yet.</p>
                  ) : (
                    <div className="space-y-3 max-h-48 overflow-y-auto">
                      {tabel_inbound.map(inb => (
                        <div key={inb.inbound_id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                          <div>
                            <p className="font-semibold text-sm text-gray-800">{inb.product_name}</p>
                            <p className="text-xs text-gray-400 font-mono">{inb.inbound_id}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-lg font-bold text-green-700">{inb.final_quantity}</span>
                            <span className="text-xs text-gray-400 ml-1">pcs</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between">
                    <span className="text-sm text-gray-500">Total Items in Warehouse:</span>
                    <span className="font-bold text-gray-800">{tabel_inbound.reduce((acc, i) => acc + i.final_quantity, 0)} pcs</span>
                  </div>
                </div>
              </div>

              {/* Discrepancy Rate Alert */}
              {parseFloat(discrepancyRate) > 20 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertTriangle className="text-red-500 mt-0.5 shrink-0" size={20} />
                  <div>
                    <h4 className="font-semibold text-red-800">High Discrepancy Rate Detected</h4>
                    <p className="text-sm text-red-700 mt-1">
                      Current discrepancy rate is <strong>{discrepancyRate}%</strong>, exceeding the 20% threshold. Consider reviewing vendor accuracy or the computer vision model's calibration.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
