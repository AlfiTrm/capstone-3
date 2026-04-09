import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

const defaultUsers = [
  { id: 'vd-01', name: 'Vendor Alpha', role: 'vendor' },
  { id: 'sc-01', name: 'Scanner Bravo', role: 'scanner' },
  { id: 'mg-01', name: 'Manager Charlie', role: 'manager' },
  { id: 'ad-01', name: 'Admin Delta', role: 'admin' },
];

export const AppProvider = ({ children }) => {
  // Sync state with localStorage to simulate persistence
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [users] = useState(defaultUsers);

  const [tabel_outbound, setTabelOutbound] = useState(() => {
    const saved = localStorage.getItem('tabel_outbound');
    const parsed = saved ? JSON.parse(saved) : [];
    // Handle old schema which lacks the nested 'items' array
    return parsed.map(s => s.items ? s : { ...s, items: [] });
  });

  const [tabel_cv_result, setTabelCvResult] = useState(() => {
    const saved = localStorage.getItem('tabel_cv_result');
    return saved ? JSON.parse(saved) : [];
  });

  const [tabel_inbound, setTabelInbound] = useState(() => {
    const saved = localStorage.getItem('tabel_inbound');
    return saved ? JSON.parse(saved) : [];
  });

  const [tabel_discrepancy, setTabelDiscrepancy] = useState(() => {
    const saved = localStorage.getItem('tabel_discrepancy');
    return saved ? JSON.parse(saved) : [];
  });

  const [tabel_actions, setTabelActions] = useState(() => {
    const saved = localStorage.getItem('tabel_discrepancy_action');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => { localStorage.setItem('currentUser', JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem('tabel_outbound', JSON.stringify(tabel_outbound)); }, [tabel_outbound]);
  useEffect(() => { localStorage.setItem('tabel_cv_result', JSON.stringify(tabel_cv_result)); }, [tabel_cv_result]);
  useEffect(() => { localStorage.setItem('tabel_inbound', JSON.stringify(tabel_inbound)); }, [tabel_inbound]);
  useEffect(() => { localStorage.setItem('tabel_discrepancy', JSON.stringify(tabel_discrepancy)); }, [tabel_discrepancy]);
  useEffect(() => { localStorage.setItem('tabel_discrepancy_action', JSON.stringify(tabel_actions)); }, [tabel_actions]);

  const login = (id) => {
    const user = users.find(u => u.id === id);
    if (user) {
      setCurrentUser(user);
      return user;
    }
    return null;
  };

  const logout = () => setCurrentUser(null);

  const generateToken = () => Math.random().toString(36).substring(2, 10).toUpperCase();

  const addOutbound = (itemsArray) => {
    const newShipment = {
      shipment_id: `SHP-${Date.now()}`,
      vendor_id: currentUser?.id,
      vendor_name: currentUser?.name,
      items: itemsArray.map((i, idx) => ({
        item_id: `ITM-${Date.now()}-${idx}`,
        item_qr_token: generateToken(),
        product_name: i.product_name,
        target_quantity: Number(i.quantity),
        status: 'pending' // pending, verified, discrepancy
      })),
      created_at: new Date().toISOString(),
      status: 'pending' // pending, completed
    };
    setTabelOutbound([newShipment, ...tabel_outbound]);
    return newShipment;
  };

  const addCvResult = (shipment_id, item_id, total_detected) => {
    const result = {
      scan_id: `SCN-${Date.now()}`,
      shipment_id,
      item_id,
      scanner_id: currentUser?.id,
      total_detected,
      evidence_url: '/dummy-evidence.jpg', 
      created_at: new Date().toISOString(),
    };
    setTabelCvResult([result, ...tabel_cv_result]);
    return result;
  };

  const verifyItem = (shipment_id, item_id, total_detected) => {
    const shipmentIndex = tabel_outbound.findIndex(s => s.shipment_id === shipment_id);
    if (shipmentIndex === -1) return false;

    const shipment = tabel_outbound[shipmentIndex];
    const item = shipment.items.find(i => i.item_id === item_id);
    if (!item) return false;

    // Log CV
    addCvResult(shipment_id, item_id, total_detected);

    let itemStatus = 'verified';
    if (total_detected === item.target_quantity) {
      const inbound = {
        inbound_id: `INB-${Date.now()}`,
        shipment_id,
        item_id,
        product_name: item.product_name,
        final_quantity: total_detected,
        received_at: new Date().toISOString()
      };
      setTabelInbound([inbound, ...tabel_inbound]);
    } else {
      itemStatus = 'discrepancy';
      const discrepancy = {
        discrepancy_id: `DSC-${Date.now()}`,
        shipment_id,
        item_id,
        product_name: item.product_name,
        target_quantity: item.target_quantity,
        detected_quantity: total_detected,
        discrepancy_amount: Math.abs(item.target_quantity - total_detected),
        status: 'pending', 
        created_at: new Date().toISOString()
      };
      setTabelDiscrepancy([discrepancy, ...tabel_discrepancy]);
    }

    // Update nested item status
    const updatedItems = shipment.items.map(i => i.item_id === item_id ? { ...i, status: itemStatus } : i);
    
    // Check if entire shipment is completed
    const isCompleted = updatedItems.every(i => i.status !== 'pending');
    
    const updatedShipments = [...tabel_outbound];
    updatedShipments[shipmentIndex] = {
      ...shipment,
      items: updatedItems,
      status: isCompleted ? 'completed' : 'pending' // A shipment is complete if all items have been evaluated.
    };
    setTabelOutbound(updatedShipments);

    return true;
  };

  const resolveDiscrepancy = (discrepancy_id, action) => {
    const dsc = tabel_discrepancy.find(d => d.discrepancy_id === discrepancy_id);
    if (!dsc) return;

    const actionLog = {
      action_id: `ACT-${Date.now()}`,
      discrepancy_id,
      item_id: dsc.item_id,
      product_name: dsc.product_name,
      manager_id: currentUser?.id,
      action, // 'approve' or 'reject'
      action_date: new Date().toISOString()
    };
    setTabelActions([actionLog, ...tabel_actions]);

    setTabelDiscrepancy(prev => prev.map(d => d.discrepancy_id === discrepancy_id ? { ...d, status: action } : d));
    
    if (action === 'approve') {
       const inbound = {
        inbound_id: `INB-${Date.now()}`,
        shipment_id: dsc.shipment_id,
        item_id: dsc.item_id,
        product_name: dsc.product_name,
        final_quantity: dsc.detected_quantity,
        received_at: new Date().toISOString()
      };
      setTabelInbound([inbound, ...tabel_inbound]);
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser, users, login, logout,
      tabel_outbound, addOutbound,
      tabel_cv_result, verifyItem, // Note changed from verifyShipment
      tabel_inbound,
      tabel_discrepancy, resolveDiscrepancy,
      tabel_actions
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
