import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Package, Plus, Trash2, Send, X, QrCode, Printer } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';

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

export default function VendorDashboard() {
  const { tabel_outbound, addOutbound } = useAppContext();
  
  // Local cart for multi-item shipment
  const [quantity, setQuantity] = useState('');
  const [productName, setProductName] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [recentlyGenerated, setRecentlyGenerated] = useState(null);

  // Filter for only this vendor's shipments or all shipments in this mock
  const { currentUser } = useAppContext();
  const myShipments = tabel_outbound.filter(s => s.vendor_id === currentUser?.id);

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!productName || !quantity || isNaN(quantity) || quantity <= 0) return;
    
    setCartItems([...cartItems, { product_name: productName, quantity }]);
    setProductName('');
    setQuantity('');
  };

  const handleRemoveItem = (index) => {
    setCartItems(cartItems.filter((_, i) => i !== index));
  };

  const handleSubmitShipment = () => {
    if (cartItems.length === 0) return;
    const newShipment = addOutbound(cartItems);
    setRecentlyGenerated(newShipment);
    setCartItems([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Package className="text-[#003399]" />
          Vendor Shipments
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Form Section */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Add Item</h2>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Product Name</label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="mt-1 w-full border border-gray-300 rounded-md p-2 focus:ring-[#003399] focus:border-[#003399] outline-none"
                  placeholder="e.g., L3A Controller"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Target Quantity</label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="mt-1 w-full border border-gray-300 rounded-md p-2 focus:ring-[#003399] focus:border-[#003399] outline-none"
                  placeholder="e.g., 5000"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-slate-200 text-slate-800 p-2 rounded-md hover:bg-slate-300 transition flex items-center justify-center gap-2 font-medium"
              >
                <Plus size={18} /> Add to List
              </button>
            </form>
          </div>

          {/* Pending Items in current Shipment */}
          <div className="bg-blue-50 p-6 rounded-lg shadow-sm border border-blue-200">
            <h2 className="text-sm font-bold text-[#003399] mb-3 uppercase tracking-wider">Current Shipment</h2>
            
            {cartItems.length === 0 ? (
               <p className="text-gray-500 text-sm">No items added.</p>
            ) : (
                <div className="space-y-2 mb-4 max-h-48 overflow-y-auto pr-2">
                  {cartItems.map((item, idx) => (
                    <div key={idx} className="bg-white p-2 rounded text-sm flex justify-between items-center shadow-sm border border-gray-200">
                       <div className="overflow-hidden">
                         <div className="font-bold text-gray-800 truncate">{item.product_name}</div>
                         <div className="text-gray-500">{item.quantity} pcs</div>
                       </div>
                       <button onClick={() => handleRemoveItem(idx)} className="text-red-500 hover:bg-red-50 p-1 rounded">
                         <Trash2 size={16} />
                       </button>
                    </div>
                  ))}
                </div>
            )}
            
            <button
              onClick={handleSubmitShipment}
              disabled={cartItems.length === 0}
              className="w-full bg-[#003399] text-white p-2 rounded-md hover:bg-blue-800 disabled:bg-gray-400 transition flex items-center justify-center gap-2 font-medium"
            >
              <Send size={18} /> Generate Token
            </button>
          </div>
        </div>

        {/* List Section */}
        <div className="md:col-span-3 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Generated Shipments</h2>
          {myShipments.length === 0 ? (
            <p className="text-gray-500 text-sm">No shipments created yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-sm text-gray-600">
                    <th className="pb-3 px-2">Shipment ID</th>
                    <th className="pb-3 px-2">Total Items</th>
                    <th className="pb-3 px-2">Total Quantity</th>
                    <th className="pb-3 px-2">Status</th>
                    <th className="pb-3 px-2">Created At</th>
                    <th className="pb-3 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {myShipments.map((s) => (
                    <tr key={s.shipment_id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 text-sm">
                      <td className="py-3 px-2 font-medium text-gray-800">{s.shipment_id}</td>
                      <td className="py-3 px-2">{s.items.length} Products</td>
                      <td className="py-3 px-2">{s.items.reduce((acc, curr) => acc + curr.target_quantity, 0)} pcs</td>
                      <td className="py-3 px-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          s.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          s.status === 'completed' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {s.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-gray-500 text-xs whitespace-nowrap">{formatDate(s.created_at)}</td>
                      <td className="py-3 px-2 text-right">
                        <button 
                          onClick={() => setRecentlyGenerated(s)}
                          className="text-[#003399] hover:bg-blue-50 px-3 py-1 rounded border border-[#003399] inline-flex flex-col items-center justify-center gap-1 transition"
                          title="View QRs"
                        >
                          <QrCode size={16} /> <span className="text-xs font-semibold">QRs</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* QR Code Modal for newly generated shipment */}
      {recentlyGenerated && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 print:p-0 print:bg-white print:inset-auto print:absolute">
          <style>
            {`
              @media print {
                body * { visibility: hidden; }
                #qr-modal-content, #qr-modal-content * { visibility: visible; }
                #qr-modal-content {
                  position: absolute;
                  left: 0;
                  top: 0;
                  width: 100vw;
                  min-height: 100vh;
                  margin: 0;
                  padding: 2cm;
                  box-shadow: none;
                  background: white;
                }
                .no-print { display: none !important; }
              }
            `}
          </style>

          <div id="qr-modal-content" className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:border-none">
            <div className="bg-[#003399] p-4 flex justify-between items-center text-white no-print">
              <h3 className="font-bold">Generated Item QR Codes</h3>
              <button onClick={() => setRecentlyGenerated(null)} className="hover:bg-blue-800 p-1 rounded">
                <X size={20} />
              </button>
            </div>
            
            <div className="print:hidden hidden print:block mb-6">
               <h1 className="text-2xl font-bold text-gray-800 border-b-2 border-gray-800 pb-2">Shipment Tag: {recentlyGenerated.shipment_id}</h1>
            </div>

            <div className="p-6 pb-2 overflow-y-auto print:overflow-visible space-y-6 bg-gray-100 print:bg-white flex-1">
              <p className="text-gray-600 text-sm mb-4 text-center no-print">Print and attach these unique QR Tokens to each specific product/box in the shipment.</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-4 print:gap-8">
                {recentlyGenerated.items.map((itm) => (
                  <div key={itm.item_id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 print:border-gray-800 print:break-inside-avoid flex flex-col items-center">
                    <div className="font-bold text-gray-800 text-lg mb-1" style={{ fontSize: '1.2rem' }}>{itm.product_name}</div>
                    <div className="text-gray-500 text-sm mb-4">Target: {itm.target_quantity} pcs</div>
                    
                    <div className="bg-white p-3 border border-gray-200 print:border-0 print:p-0 rounded-xl inline-block mb-3">
                      <QRCodeCanvas 
                        value={`EPSON-VRF::${recentlyGenerated.shipment_id}::${itm.item_id}::${itm.product_name.replace(/ /g,'_')}::${itm.item_qr_token}`}
                        size={150}
                        level="H"
                        fgColor="#111111"
                        bgColor="#ffffff"
                      />
                    </div>
                    
                    <div className="w-full bg-blue-50 border border-blue-100 print:border-gray-300 print:bg-transparent p-2 rounded-lg text-center">
                      <div className="text-xs text-blue-600 print:text-gray-500 font-semibold uppercase tracking-wide">Text Token</div>
                      <div className="font-mono text-lg font-bold text-[#003399] print:text-black tracking-widest">{itm.item_qr_token}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="p-4 border-t border-gray-200 bg-white shadow-[0_-4px_6px_rgba(0,0,0,0.05)] flex gap-3 no-print">
              <button 
                onClick={() => window.print()}
                className="w-1/3 bg-gray-100 text-gray-800 py-3 rounded-md hover:bg-gray-200 transition font-medium flex items-center justify-center gap-2 border border-gray-300"
              >
                <Printer size={18} /> Print Tags
              </button>
              <button 
                onClick={() => setRecentlyGenerated(null)}
                className="w-2/3 bg-[#003399] text-white py-3 rounded-md hover:bg-blue-800 transition font-medium"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
