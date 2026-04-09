import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { ScanLine, Link2, CheckCircle2, XCircle, Camera, PackageSearch, ArrowRight, Keyboard } from 'lucide-react';
import { Scanner } from '@yudiel/react-qr-scanner';

export default function ScannerDashboard() {
  const { tabel_outbound, verifyItem } = useAppContext();
  
  const [step, setStep] = useState(1);
  const [scanToken, setScanToken] = useState('');
  const [isCameraMode, setIsCameraMode] = useState(true);

  const [activeShipment, setActiveShipment] = useState(null); // Reference to original 
  const [activeItem, setActiveItem] = useState(null); // The specific item currently being scanned
  const [errorMsg, setErrorMsg] = useState('');

  // CV simulation state
  const [isCapturing, setIsCapturing] = useState(false);
  const [accumulatedCount, setAccumulatedCount] = useState(0);
  const [batchCount, setBatchCount] = useState(0);
  const [captureQuality, setCaptureQuality] = useState(null); // null | 'clear' | 'unclear'

  // Result state
  const [itemResult, setItemResult] = useState(null); // 'match' or 'mismatch'

  const processToken = (rawValue) => {
    if (!rawValue) return;

    // Support rich QR format: "EPSON-VRF::shipment_id::item_id::product::TOKEN"
    let tokenValue = rawValue;
    if (rawValue.startsWith('EPSON-VRF::')) {
      const parts = rawValue.split('::');
      tokenValue = parts[parts.length - 1]; // last segment is the actual token
    }

    let foundShipment = null;
    let foundItem = null;

    for (const shipment of tabel_outbound) {
      const item = shipment.items?.find(i => i.item_qr_token === tokenValue || i.item_id === tokenValue);
      if (item) {
        foundShipment = shipment;
        foundItem = item;
        break;
      }
    }

    if (!foundItem) {
      setErrorMsg('Product QR Token not found. Please check token.');
      return;
    }
    
    // Jump straight to the specific product's scanning UI
    setActiveShipment(foundShipment);
    setActiveItem(foundItem);
    setAccumulatedCount(0);
    setBatchCount(0);
    setItemResult(null);
    setStep(3); // Capture mode
    setErrorMsg('');
  };

  const handleLookup = (e) => {
    e.preventDefault();
    processToken(scanToken);
  };

  const handleCameraScan = (resultArray) => {
    if (resultArray && resultArray.length > 0) {
      const text = resultArray[0].rawValue;
      if (text) {
        setScanToken(text);
        processToken(text);
      }
    }
  };

  const handleCapture = () => {
    setIsCapturing(true);
    setCaptureQuality(null);
    // Simulate AI capturing — 30% chance of unclear/blurry result
    setTimeout(() => {
      const isUnclear = Math.random() < 0.3;
      if (isUnclear) {
        // Blurry/unclear — give an unreliable low number but flag it
        const noisyCount = Math.floor(Math.random() * 15) + 1;
        setBatchCount(noisyCount);
        setCaptureQuality('unclear');
      } else {
        const detectedThisBatch = Math.floor(Math.random() * Math.min(490, activeItem.target_quantity)) + 10;
        setBatchCount(detectedThisBatch);
        setCaptureQuality('clear');
      }
      setIsCapturing(false);
    }, 2000);
  };

  const handleRetake = () => {
    setBatchCount(0);
    setCaptureQuality(null);
  };

  const handleAccumulate = () => {
    setAccumulatedCount(prev => prev + batchCount);
    setBatchCount(0);
    setCaptureQuality(null);
  };

  const handleFinishItem = () => {
    const isSuccess = verifyItem(activeShipment.shipment_id, activeItem.item_id, accumulatedCount);
    if (isSuccess) {
      const matchStatus = accumulatedCount === activeItem.target_quantity ? 'match' : 'mismatch';
      setItemResult(matchStatus);
      setStep(4); // Item Result Mode
    }
  };

  const handleReturnToMenu = () => {
    // We go back to scan token screen for the next product
    resetScanner();
  };

  const resetScanner = () => {
    setStep(1);
    setScanToken('');
    setActiveShipment(null);
    setActiveItem(null);
    setAccumulatedCount(0);
    setBatchCount(0);
    setCaptureQuality(null);
    setItemResult(null);
    setErrorMsg('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <ScanLine className="text-[#003399]" />
          Scanner Interface
        </h1>
        {step > 1 && step < 5 && (
          <button onClick={resetScanner} className="px-3 py-1 bg-gray-200 text-sm rounded-md hover:bg-gray-300">
            Cancel Processing
          </button>
        )}
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 min-h-[400px]">
        {/* Step 1: Input QR Token */}
        {step === 1 && (
          <div className="max-w-md mx-auto py-8 text-center space-y-6">
            <div className="flex justify-center mb-2">
              <div className="bg-gray-100 p-1 rounded-lg inline-flex shadow-sm">
                <button 
                  onClick={() => setIsCameraMode(true)}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition flex items-center justify-center gap-2 ${isCameraMode ? 'bg-white shadow text-[#003399]' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <Camera size={16} /> Live Scanner
                </button>
                <button 
                  onClick={() => setIsCameraMode(false)}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition flex items-center justify-center gap-2 ${!isCameraMode ? 'bg-white shadow text-[#003399]' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <Keyboard size={16} /> Manual Input
                </button>
              </div>
            </div>

            {isCameraMode ? (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">Point your camera at a Product QR Code.</p>
                <div className="bg-black rounded-2xl overflow-hidden aspect-square border-[6px] border-gray-100 shadow-[inset_0_4px_12px_rgba(0,0,0,0.5)] relative flex items-center justify-center">
                  <div className="w-full h-full scale-105">
                     <Scanner 
                       onScan={handleCameraScan} 
                       onError={(error) => console.log(error?.message)} 
                       options={{ delayBetweenScanAttempts: 1000 }}
                     />
                  </div>
                  <div className="absolute inset-0 border-2 border-dashed border-[#003399]/70 m-12 rounded-xl pointer-events-none z-10 transition-all shadow-[0_0_0_100vw_rgba(0,0,0,0.2)]"></div>
                  {errorMsg && <div className="absolute bottom-4 left-4 right-4 bg-red-600/90 text-white p-2 text-sm rounded shadow-lg z-20 animate-pulse">{errorMsg}</div>}
                </div>
              </div>
            ) : (
              <div className="space-y-6 pt-4">
                <div className="mx-auto w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center text-[#003399]">
                  <Link2 size={40} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Enter Shipment Token</h2>
                  <p className="text-sm text-gray-500 mt-2">Enter the target QR Token string to begin tracking bounds.</p>
                </div>
                {errorMsg && <div className="text-red-600 bg-red-50 p-2 text-sm rounded">{errorMsg}</div>}
                <form onSubmit={handleLookup} className="flex gap-2">
                  <input 
                    value={scanToken}
                    onChange={e => setScanToken(e.target.value)}
                    placeholder="e.g., QX83JD2..."
                    className="flex-1 w-full border border-gray-300 rounded-md p-3 focus:ring-[#003399] focus:border-[#003399] outline-none font-mono tracking-wider"
                  />
                  <button className="bg-[#003399] text-white px-6 rounded-md hover:bg-blue-800 transition">
                    Start
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Step 3: CV Loop for Active Item */}
        {step === 3 && activeItem && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6 flex flex-col justify-between h-full">
              <div>
                <h2 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4 text-[#003399] flex items-center gap-2">
                  <PackageSearch size={20} /> Scanning Sequence
                </h2>
                <div className="bg-blue-50 p-4 border border-blue-100 rounded-lg space-y-2 mb-4">
                  <div className="text-sm text-gray-500 uppercase tracking-wider">Active Target Profile</div>
                  <div className="font-bold text-xl text-blue-900">{activeItem.product_name}</div>
                  <div className="text-sm text-gray-600">Total Expected: <span className="font-bold">{activeItem.target_quantity} pcs</span></div>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="text-sm font-medium text-gray-600 mb-2">Total Accumulated Count</h3>
                <div className="text-4xl font-bold text-gray-800 flex items-end gap-2">
                  {accumulatedCount} 
                  <span className="text-sm font-normal text-gray-500 uppercase tracking-widest pl-2 mb-1 border-l-2 border-gray-300">verified</span>
                </div>
              </div>
            </div>

            <div className="space-y-6 flex flex-col">
              {/* Camera Simulation View */}
              <div className="bg-slate-900 rounded-lg aspect-video flex flex-col items-center justify-center relative overflow-hidden">
                {isCapturing ? (
                  <div className="text-white flex flex-col items-center">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <span className="text-sm font-medium tracking-wider text-center">
                      AI RECOGNIZING<br/>
                      <span className="text-blue-300 text-xs">{activeItem.product_name}</span>
                    </span>
                  </div>
                ) : captureQuality === 'unclear' ? (
                  // Blurry/unclear capture state
                  <div className="text-white text-center px-4">
                    <div
                      className="text-5xl font-bold mb-2"
                      style={{ filter: 'blur(3px)', color: '#facc15' }}
                    >
                      +{batchCount}
                    </div>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span>
                      <span className="text-yellow-400 text-sm font-bold uppercase tracking-widest">Image Unclear</span>
                      <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span>
                    </div>
                    <p className="text-gray-400 text-xs">Low confidence result. Retake for accuracy.</p>
                  </div>
                ) : captureQuality === 'clear' ? (
                  <div className="text-white text-center">
                    <span className="block text-5xl font-bold text-green-400">+{batchCount}</span>
                    <span className="text-sm text-gray-400 uppercase">detected in batch</span>
                  </div>
                ) : (
                  <div className="text-gray-500 flex flex-col items-center">
                    <Camera size={48} className="mb-2 opacity-50" />
                    <span>Ready for Capture</span>
                  </div>
                )}
                {/* Overlays */}
                <div className={`absolute inset-0 border-2 border-dashed m-4 rounded pointer-events-none transition-colors ${
                  captureQuality === 'unclear' ? 'border-yellow-400/70' :
                  captureQuality === 'clear' ? 'border-green-400/70' :
                  'border-blue-500/30'
                }`}></div>
                {/* Blur noise overlay for unclear state */}
                {captureQuality === 'unclear' && (
                  <div className="absolute inset-0 pointer-events-none" style={{
                    backdropFilter: 'blur(1px)',
                    background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.07) 0px, transparent 1px, transparent 3px)'
                  }}></div>
                )}
              </div>

              {/* Warning banner for unclear */}
              {captureQuality === 'unclear' && (
                <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3 flex items-start gap-3">
                  <span className="text-yellow-500 text-lg mt-0.5">⚠️</span>
                  <div className="flex-1 text-sm">
                    <div className="font-semibold text-yellow-800">Scan result unclear</div>
                    <div className="text-yellow-700">Image quality too low. Please retake for accurate count.</div>
                  </div>
                </div>
              )}

              {/* Buttons — change layout based on capture quality */}
              {captureQuality === 'unclear' ? (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleRetake}
                    className="bg-yellow-500 text-white py-3 rounded-md hover:bg-yellow-600 transition font-medium text-sm flex items-center justify-center gap-2"
                  >
                    🔄 Retake Photo
                  </button>
                  <button
                    onClick={handleAccumulate}
                    className="bg-gray-600 text-white py-3 rounded-md hover:bg-gray-700 transition font-medium text-sm"
                  >
                    Accept Anyway
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 mt-auto">
                  <button 
                    onClick={handleCapture} 
                    disabled={isCapturing || captureQuality === 'clear'}
                    className="bg-[#003399] text-white py-3 rounded-md hover:bg-blue-800 disabled:bg-gray-400 transition font-medium text-sm"
                  >
                    Capture Batch
                  </button>
                  <button 
                    onClick={handleAccumulate} 
                    disabled={isCapturing || captureQuality !== 'clear'}
                    className="bg-green-600 text-white py-3 rounded-md hover:bg-green-700 disabled:bg-gray-400 transition font-medium text-sm"
                  >
                    Accumulate & Save
                  </button>
                </div>
              )}

              <div className="pt-4 border-t border-gray-200 text-center">
                <button 
                  onClick={handleFinishItem} 
                  className="w-full text-[#003399] font-medium border border-[#003399] py-3 rounded-md hover:bg-blue-50 transition"
                >
                  Finish This Item
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Individual Item Result */}
        {step === 4 && (
          <div className="max-w-lg mx-auto py-8 text-center space-y-6">
            <div className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center ${itemResult === 'match' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
              {itemResult === 'match' ? <CheckCircle2 size={48} /> : <XCircle size={48} />}
            </div>
            
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {itemResult === 'match' ? 'Item Matched!' : 'Item Discrepancy Detected'}
              </h2>
              <p className="text-gray-500 mt-2 font-medium">Product: {activeItem.product_name}</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg flex justify-around border border-gray-200">
               <div>
                  <span className="block text-xs uppercase text-gray-500">Target</span>
                  <span className="text-xl font-bold">{activeItem.target_quantity}</span>
               </div>
               <div>
                  <span className="block text-xs uppercase text-gray-500">Detected</span>
                  <span className={`text-xl font-bold ${itemResult === 'match' ? 'text-green-600' : 'text-red-600'}`}>
                    {accumulatedCount}
                  </span>
               </div>
            </div>

            <button 
              onClick={handleReturnToMenu} 
              className="bg-[#003399] w-full flex justify-center items-center gap-2 text-white py-3 rounded-md hover:bg-blue-800 transition font-medium"
            >
              Scan Next Product QR <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
