import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import {
  BarChart3, AlertTriangle, CheckCircle2, XCircle,
  PackageCheck, Package, Clock, ChevronRight, TrendingUp, Calendar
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

const StatusBadge = ({ status }) => {
  const map = {
    pending:    { cls: 'bg-yellow-100 text-yellow-800 border-yellow-200',  label: 'PENDING' },
    approve:    { cls: 'bg-green-100 text-green-800 border-green-200',     label: 'APPROVED' },
    reject:     { cls: 'bg-red-100 text-red-800 border-red-200',           label: 'REJECTED' },
    verified:   { cls: 'bg-blue-100 text-blue-800 border-blue-200',        label: 'VERIFIED' },
    discrepancy:{ cls: 'bg-orange-100 text-orange-800 border-orange-200',  label: 'MISMATCH' },
    completed:  { cls: 'bg-green-100 text-green-800 border-green-200',     label: 'COMPLETED' },
  };
  const s = map[status] ?? { cls: 'bg-gray-100 text-gray-600 border-gray-200', label: status?.toUpperCase() ?? 'UNKNOWN' };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold border ${s.cls}`}>
      {s.label}
    </span>
  );
};

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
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

export default function ManagerDashboard() {
  const { tabel_outbound, tabel_discrepancy, tabel_inbound, resolveDiscrepancy, currentUser } = useAppContext();
  const [activeTab, setActiveTab] = useState('pending');

  // --- Derived Stats ---
  const allItems = tabel_outbound.flatMap(s => s.items);
  const totalShipments = tabel_outbound.length;
  const matchedItems = allItems.filter(i => i.status === 'verified').length;
  const pendingDiscrepancies = tabel_discrepancy.filter(d => d.status === 'pending');
  const rejectedCount = tabel_discrepancy.filter(d => d.status === 'reject').length;
  const inboundCount = tabel_inbound.length;

  const handleAction = (id, action) => {
    resolveDiscrepancy(id, action);
  };

  const tabs = [
    { id: 'pending', label: 'Pending Review', count: pendingDiscrepancies.length },
    { id: 'all',     label: 'All Discrepancies', count: tabel_discrepancy.length },
    { id: 'shipments', label: 'Shipment Overview', count: totalShipments },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <BarChart3 className="text-[#003399]" /> Manager Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-1">Welcome, {currentUser?.name}. Review and resolve all shipment discrepancies.</p>
        </div>
        <div className="text-xs text-gray-400 bg-gray-50 px-3 py-2 rounded-lg border">
          {new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Package}       label="Total Shipments"      value={totalShipments}              color="border-t-[#003399]" />
        <StatCard icon={CheckCircle2}  label="Items Matched"        value={matchedItems}                color="border-t-green-500" sub="items" />
        <StatCard icon={AlertTriangle} label="Pending Review"       value={pendingDiscrepancies.length} color="border-t-yellow-500" sub="discrepancies" />
        <StatCard icon={PackageCheck}  label="Inbound Received"     value={inboundCount}                color="border-t-blue-400" sub="items" />
      </div>

      {/* Tab Navigation */}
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
              {tab.count > 0 && (
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  activeTab === tab.id ? 'bg-[#003399] text-white' : 'bg-gray-100 text-gray-600'
                }`}>{tab.count}</span>
              )}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* ── TAB 1: Pending Review ── */}
          {activeTab === 'pending' && (
            <>
              {pendingDiscrepancies.length === 0 ? (
                <div className="py-16 text-center">
                  <CheckCircle2 size={48} className="mx-auto text-green-400 mb-4" />
                  <h3 className="font-semibold text-gray-700">All Clear!</h3>
                  <p className="text-sm text-gray-500 mt-1">No discrepancies are awaiting your review.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingDiscrepancies.map((d) => {
                    const variance = d.detected_quantity - d.target_quantity;
                    return (
                      <div key={d.discrepancy_id} className="border border-orange-200 bg-orange-50/30 rounded-xl p-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          {/* Left: Info */}
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <AlertTriangle size={14} className="text-orange-500" />
                              <span className="text-xs text-gray-400 font-mono">{d.discrepancy_id}</span>
                              <StatusBadge status="pending" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-800">{d.product_name}</h3>
                            <div className="flex flex-col gap-1 mt-1">
                              <p className="text-sm text-gray-500 flex items-center gap-1">
                                <ChevronRight size={12} /> Shipment: <span className="font-mono text-[#003399] font-semibold">{d.shipment_id}</span>
                              </p>
                              <p className="text-[10px] text-gray-400 flex items-center gap-1 uppercase tracking-wider">
                                <Clock size={10} /> Detected at: {formatDate(d.created_at)}
                              </p>
                            </div>
                          </div>

                          {/* Right: Numbers */}
                          <div className="flex gap-6 text-center">
                            <div>
                              <div className="text-xs uppercase text-gray-400 tracking-wide mb-1">Target</div>
                              <div className="text-2xl font-bold text-gray-800">{d.target_quantity}</div>
                            </div>
                            <div className="border-l border-gray-200 pl-6">
                              <div className="text-xs uppercase text-gray-400 tracking-wide mb-1">Detected</div>
                              <div className="text-2xl font-bold text-red-600">{d.detected_quantity}</div>
                            </div>
                            <div className="border-l border-gray-200 pl-6">
                              <div className="text-xs uppercase text-gray-400 tracking-wide mb-1">Variance</div>
                              <div className={`text-2xl font-bold ${variance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                {variance > 0 ? `+${variance}` : variance}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="mt-4 flex gap-3 pt-4 border-t border-orange-200">
                          <button
                            onClick={() => handleAction(d.discrepancy_id, 'approve')}
                            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-green-600 text-white hover:bg-green-700 transition font-semibold text-sm"
                          >
                            <CheckCircle2 size={16} /> Accept Variance
                          </button>
                          <button
                            onClick={() => handleAction(d.discrepancy_id, 'reject')}
                            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition font-semibold text-sm"
                          >
                            <XCircle size={16} /> Reject — Return to Vendor
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ── TAB 2: All Discrepancies ── */}
          {activeTab === 'all' && (
            <>
              {tabel_discrepancy.length === 0 ? (
                <p className="text-gray-500 text-sm py-8 text-center">No discrepancy records yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wide">
                        <th className="pb-3 px-2">ID</th>
                        <th className="pb-3 px-2">Product</th>
                        <th className="pb-3 px-2">Shipment</th>
                        <th className="pb-3 px-2 text-center">Target</th>
                        <th className="pb-3 px-2 text-center">Detected</th>
                        <th className="pb-3 px-2 text-center">Variance</th>
                        <th className="pb-3 px-2 text-center">Status</th>
                        <th className="pb-3 px-3 text-right">Created At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tabel_discrepancy.map((d) => {
                        const variance = d.detected_quantity - d.target_quantity;
                        return (
                          <tr key={d.discrepancy_id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-2 font-mono text-gray-400 text-xs">{d.discrepancy_id}</td>
                            <td className="py-3 px-2 font-semibold text-gray-800">{d.product_name}</td>
                            <td className="py-3 px-2 font-mono text-[#003399] text-xs">{d.shipment_id}</td>
                            <td className="py-3 px-2 text-center">{d.target_quantity}</td>
                            <td className="py-3 px-2 text-center font-bold text-red-600">{d.detected_quantity}</td>
                            <td className="py-3 px-2 text-center">
                              <span className={`font-bold ${variance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                {variance > 0 ? `+${variance}` : variance}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-center">
                              <StatusBadge status={d.status} />
                            </td>
                            <td className="py-3 px-3 text-right text-gray-400 text-[10px] whitespace-nowrap">{formatDate(d.created_at)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* ── TAB 3: Shipment Overview ── */}
          {activeTab === 'shipments' && (
            <>
              {tabel_outbound.length === 0 ? (
                <p className="text-gray-500 text-sm py-8 text-center">No shipments recorded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wide">
                        <th className="pb-3 px-2">Shipment ID</th>
                        <th className="pb-3 px-2">Vendor</th>
                        <th className="pb-3 px-2">Items</th>
                        <th className="pb-3 px-2 text-center">Verified</th>
                        <th className="pb-3 px-2 text-center">Mismatch</th>
                        <th className="pb-3 px-2 text-center">Pending</th>
                        <th className="pb-3 px-2 text-center">Status</th>
                        <th className="pb-3 px-3 text-right">Created At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tabel_outbound.map((s) => {
                        const verified = s.items.filter(i => i.status === 'verified').length;
                        const mismatch = s.items.filter(i => i.status === 'discrepancy').length;
                        const pending  = s.items.filter(i => i.status === 'pending').length;
                        return (
                          <tr key={s.shipment_id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-2 font-mono text-xs text-gray-500">{s.shipment_id}</td>
                            <td className="py-3 px-2 font-medium text-gray-800">{s.vendor_name}</td>
                            <td className="py-3 px-2 text-gray-600">{s.items.length} products</td>
                            <td className="py-3 px-2 text-center">
                              <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-xs font-bold">{verified}</span>
                            </td>
                            <td className="py-3 px-2 text-center">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${mismatch > 0 ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-400'}`}>{mismatch}</span>
                            </td>
                            <td className="py-3 px-2 text-center">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${pending > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-400'}`}>{pending}</span>
                            </td>
                            <td className="py-3 px-2 text-center">
                              <StatusBadge status={s.status} />
                            </td>
                            <td className="py-3 px-3 text-right text-gray-400 text-[10px] whitespace-nowrap">{formatDate(s.created_at)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
