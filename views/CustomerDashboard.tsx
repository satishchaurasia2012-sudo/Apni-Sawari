
import React, { useState } from 'react';
import { User, Lead, LeadType, LeadStatus, VehicleType, SystemConfig, LocationType, Stop } from '../types';
import { VEHICLE_LABELS, VEHICLE_ICONS } from '../constants';

interface CustomerDashboardProps {
  user: User;
  config: SystemConfig;
  leads: Lead[];
  language: 'en' | 'hi';
  onAddLead: (lead: Lead) => void;
  onUpdateUser: (user: User) => void;
}

const LOCATION_TYPES = [
  { id: LocationType.HOME, icon: '🏠', label: { en: 'Home', hi: 'घर' } },
  { id: LocationType.OFFICE, icon: '🏢', label: { en: 'Office', hi: 'ऑफिस' } },
  { id: LocationType.SHOP, icon: '🛍️', label: { en: 'Shop', hi: 'दुकान' } },
  { id: LocationType.STATION, icon: '🚉', label: { en: 'Station', hi: 'स्टेशन' } },
  { id: LocationType.OTHER, icon: '📍', label: { en: 'Other', hi: 'अन्य' } },
];

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ 
  user, config, leads, language, onAddLead, onUpdateUser 
}) => {
  const [bookingMode, setBookingMode] = useState<LeadType>(LeadType.SINGLE);
  const [pickup, setPickup] = useState('');
  const [pickupType, setPickupType] = useState<LocationType>(LocationType.HOME);
  const [stops, setStops] = useState<Stop[]>([{ address: '', type: LocationType.OFFICE }]);
  const [returnLoc, setReturnLoc] = useState('');
  const [returnLocType, setReturnLocType] = useState<LocationType>(LocationType.HOME);
  const [vehicleType, setVehicleType] = useState<VehicleType>(VehicleType.AUTO);
  const [quantity, setQuantity] = useState(1);
  const [bookingDate, setBookingDate] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'selecting' | 'processing' | 'success'>('selecting');

  const t = {
    bookingType: language === 'en' ? 'Booking Mode' : 'बुकिंग मोड',
    single: language === 'en' ? 'Single Vehicle' : 'एक गाड़ी',
    bulk: language === 'en' ? 'Bulk Booking' : 'बल्क बुकिंग (एक से अधिक)',
    pickup: language === 'en' ? 'Pickup Location' : 'पिकअप स्थान',
    stop: language === 'en' ? 'Stop' : 'स्टॉप',
    addStop: language === 'en' ? 'Add Stop (+)' : 'स्टॉप जोड़ें (+)',
    lastLocation: language === 'en' ? 'Return To (Final Point)' : 'वापसी का स्थान (अंतिम पॉइंट)',
    qtyLabel: language === 'en' ? 'Number of Vehicles' : 'गाड़ियों की संख्या',
    dateLabel: language === 'en' ? 'Booking Date & Time' : 'बुकिंग की तारीख और समय',
    generate: language === 'en' ? 'Confirm & Generate Lead' : 'पुष्टि करें और लीड बनाएं',
    platformFee: language === 'en' ? 'Platform Fee' : 'प्लेटफ़ॉर्म शुल्क',
    fareNotice: language === 'en' ? 'Trip fare will be settled directly with the driver.' : 'ट्रिप का किराया सीधे ड्राइवर के साथ तय किया जाएगा।',
    selectUPI: language === 'en' ? 'Select UPI App' : 'UPI ऐप चुनें',
    processing: language === 'en' ? 'Processing Payment...' : 'भुगतान प्रोसेस हो रहा है...',
    success: language === 'en' ? 'Payment Successful!' : 'भुगतान सफल रहा!',
    totalCost: language === 'en' ? 'Total Lead Cost' : 'कुल लीड लागत',
    perVehicle: language === 'en' ? 'per vehicle' : 'प्रति वाहन'
  };

  const addStopField = () => {
    if (stops.length < 6) {
      setStops([...stops, { address: '', type: LocationType.OTHER }]);
    }
  };

  const removeStopField = (index: number) => {
    if (stops.length > 1) {
      setStops(stops.filter((_, i) => i !== index));
    }
  };

  const updateStopField = (index: number, field: keyof Stop, value: any) => {
    const newStops = [...stops];
    newStops[index] = { ...newStops[index], [field]: value };
    setStops(newStops);
  };

  const feePerVehicle = config.generationFees[vehicleType] || 25;
  const totalPlatformFee = feePerVehicle * (bookingMode === LeadType.BULK ? quantity : 1);

  const handleGenerate = () => {
    if (!pickup || stops.some(s => !s.address) || !returnLoc) {
      alert(language === 'en' ? 'Please fill all locations' : 'कृपया सभी स्थान भरें');
      return;
    }
    if (bookingMode === LeadType.BULK && !bookingDate) {
      alert(language === 'en' ? 'Please select booking date' : 'कृपया तारीख चुनें');
      return;
    }
    setPaymentStatus('selecting');
    setShowPayment(true);
  };

  const confirmPayment = () => {
    setPaymentStatus('processing');
    setTimeout(() => {
      setPaymentStatus('success');
      setTimeout(() => {
        const firstStop = stops[0];
        const intermediate = stops.slice(1);
        const newLead: Lead = {
          id: 'L-' + Math.random().toString(36).substr(2, 9),
          customerId: user.id,
          customerPhone: user.phone || '',
          pickupLocation: pickup,
          pickupType: pickupType,
          dropLocation: firstStop.address,
          dropType: firstStop.type,
          intermediateStops: intermediate,
          lastLocation: returnLoc,
          lastLocationType: returnLocType,
          pickupArea: pickup.split(',')[0],
          dropArea: firstStop.address.split(',')[0],
          vehicleType,
          leadType: bookingMode,
          quantity: bookingMode === LeadType.BULK ? quantity : 1,
          generationFee: totalPlatformFee,
          unlockFee: config.unlockFeePerVehicle * (bookingMode === LeadType.BULK ? quantity : 1),
          status: LeadStatus.AVAILABLE,
          createdAt: Date.now(),
          dateTime: bookingDate || new Date().toLocaleString()
        };
        onAddLead(newLead);
        setShowPayment(false);
        setPickup(''); 
        setStops([{ address: '', type: LocationType.OFFICE }]); 
        setReturnLoc(''); 
        setBookingDate(''); 
        setQuantity(1);
      }, 1500);
    }, 2000);
  };

  const LocationTypePicker = ({ selected, onSelect }: { selected: LocationType, onSelect: (t: LocationType) => void }) => (
    <div className="flex gap-1 overflow-x-auto pb-1 mt-1 scrollbar-hide">
      {LOCATION_TYPES.map(lt => (
        <button
          key={lt.id}
          onClick={() => onSelect(lt.id)}
          className={`flex-shrink-0 px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-all ${selected === lt.id ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-400 border-gray-100'}`}
        >
          <span>{lt.icon}</span>
          <span>{lt.label[language]}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="p-4 space-y-4 animate-fadeIn pb-24">
      {/* Booking Mode Toggle */}
      <div className="bg-white rounded-3xl p-1 flex shadow-sm border border-gray-100">
        <button 
          onClick={() => { setBookingMode(LeadType.SINGLE); setQuantity(1); }} 
          className={`flex-1 py-3 rounded-2xl flex flex-col items-center gap-1 transition-all ${bookingMode === LeadType.SINGLE ? 'bg-emerald-700 text-white shadow-lg' : 'text-gray-400'}`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
          <span className="text-[10px] font-bold uppercase tracking-widest">{t.single}</span>
        </button>
        <button 
          onClick={() => setBookingMode(LeadType.BULK)} 
          className={`flex-1 py-3 rounded-2xl flex flex-col items-center gap-1 transition-all ${bookingMode === LeadType.BULK ? 'bg-orange-600 text-white shadow-lg' : 'text-gray-400'}`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
          <span className="text-[10px] font-bold uppercase tracking-widest">{t.bulk}</span>
        </button>
      </div>

      {/* Main Booking Form */}
      <div className="bg-white rounded-3xl shadow-sm p-5 border border-gray-100 space-y-5">
        <h3 className="font-bold text-gray-800 tracking-tight">{bookingMode === LeadType.BULK ? t.bulk : t.single}</h3>
        
        <div className="space-y-4">
          {/* Pickup */}
          <div>
            <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">{t.pickup}</label>
            <input value={pickup} onChange={e => setPickup(e.target.value)} placeholder="Area/Village, Landmark" className="w-full p-4 bg-gray-50 border rounded-2xl text-sm outline-none font-medium" />
            <LocationTypePicker selected={pickupType} onSelect={setPickupType} />
          </div>

          {/* Stops */}
          <div className="space-y-4">
            {stops.map((stop, index) => (
              <div key={index} className="animate-slideInDown">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[10px] uppercase font-bold text-emerald-600">{t.stop} {index + 1}</label>
                  {index > 0 && <button onClick={() => removeStopField(index)} className="text-[9px] text-red-500 font-bold">REMOVE</button>}
                </div>
                <input value={stop.address} onChange={e => updateStopField(index, 'address', e.target.value)} placeholder={`Stop ${index + 1}`} className="w-full p-4 bg-gray-50 border rounded-2xl text-sm outline-none font-medium" />
                <LocationTypePicker selected={stop.type} onSelect={(val) => updateStopField(index, 'type', val)} />
              </div>
            ))}
            <button onClick={addStopField} className="w-full py-3 border-2 border-dashed border-emerald-100 rounded-2xl text-emerald-600 text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-50 transition-colors">
              {t.addStop}
            </button>
            
            {/* Return Point */}
            <div className="pt-2 border-t border-gray-50">
              <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">{t.lastLocation}</label>
              <input value={returnLoc} onChange={e => setReturnLoc(e.target.value)} placeholder="Return Point" className="w-full p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-sm outline-none font-bold" />
              <LocationTypePicker selected={returnLocType} onSelect={setReturnLocType} />
            </div>
          </div>

          {/* Vehicle Type Selection */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            {(Object.keys(VEHICLE_LABELS) as VehicleType[]).map(vt => (
              <button 
                key={vt} 
                onClick={() => setVehicleType(vt)} 
                className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${vehicleType === vt ? 'bg-emerald-50 border-emerald-600 shadow-sm' : 'bg-white border-gray-100 hover:border-emerald-200'}`}
              >
                <div className={vehicleType === vt ? 'text-emerald-700' : 'text-gray-400'}>{VEHICLE_ICONS[vt]}</div>
                <span className={`text-[9px] font-bold text-center leading-tight ${vehicleType === vt ? 'text-emerald-800' : 'text-gray-500'}`}>
                  {VEHICLE_LABELS[vt][language]}
                </span>
                <span className="text-[8px] font-black text-gray-400">₹{config.generationFees[vt]}</span>
              </button>
            ))}
          </div>

          {/* Bulk Quantity Selector */}
          {bookingMode === LeadType.BULK && (
            <div className="bg-gray-50 p-4 rounded-3xl flex items-center justify-between border border-gray-100 animate-fadeIn">
              <div className="flex flex-col">
                <label className="text-xs font-black text-gray-700 uppercase tracking-tighter">{t.qtyLabel}</label>
                <span className="text-[10px] text-gray-400 font-bold">(₹{feePerVehicle} {t.perVehicle})</span>
              </div>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-full bg-white border-2 border-gray-100 flex items-center justify-center font-black text-lg active:scale-90 transition-all text-gray-600"
                >
                  -
                </button>
                <span className="text-xl font-black w-8 text-center text-emerald-700">{quantity}</span>
                <button 
                  onClick={() => setQuantity(Math.min(50, quantity + 1))}
                  className="w-10 h-10 rounded-full bg-white border-2 border-gray-100 flex items-center justify-center font-black text-lg active:scale-90 transition-all text-gray-600"
                >
                  +
                </button>
              </div>
            </div>
          )}

          {/* Booking Date (Mandatory for Bulk) */}
          {bookingMode === LeadType.BULK && (
            <div className="animate-fadeIn">
              <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">{t.dateLabel}</label>
              <input 
                type="datetime-local" 
                value={bookingDate} 
                onChange={e => setBookingDate(e.target.value)} 
                className="w-full p-4 bg-gray-50 border rounded-2xl text-sm outline-none font-bold text-emerald-700"
              />
            </div>
          )}

          {/* Dynamic Cost Summary (Requested) */}
          <div className="pt-4 animate-fadeIn">
            <div className="bg-emerald-50 p-4 rounded-2xl flex justify-between items-center border border-emerald-100">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{t.totalCost}</span>
                <span className="text-[9px] text-emerald-400 font-bold">
                   ₹{feePerVehicle} x {quantity} {quantity > 1 ? 'Units' : 'Unit'}
                </span>
              </div>
              <span className="text-2xl font-black text-emerald-700">₹{totalPlatformFee}</span>
            </div>
          </div>

          <button onClick={handleGenerate} className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all">
            {t.generate}
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-end justify-center backdrop-blur-[2px]">
          <div className="bg-white w-full max-w-md rounded-t-[40px] p-8 pb-12 space-y-6 animate-slideInUp relative overflow-hidden shadow-2xl">
            {paymentStatus === 'selecting' ? (
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-black text-gray-800 uppercase tracking-tight">{t.platformFee}</h2>
                  <button onClick={() => setShowPayment(false)} className="text-gray-400 bg-gray-50 w-10 h-10 rounded-full flex items-center justify-center font-bold text-xl">&times;</button>
                </div>
                
                <div className="p-6 bg-emerald-50 rounded-[32px] flex justify-between items-center border border-emerald-100 shadow-inner">
                  <div className="flex flex-col">
                    <span className="text-emerald-700 uppercase text-[10px] font-black tracking-widest">Total to Pay</span>
                    <span className="text-[11px] text-emerald-600 font-bold mt-1">₹{feePerVehicle} x {quantity} {quantity > 1 ? 'Vehicles' : 'Vehicle'}</span>
                  </div>
                  <span className="text-4xl font-black text-emerald-800">₹{totalPlatformFee}</span>
                </div>

                <div className="space-y-4 pt-2">
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest px-1">{t.selectUPI}</p>
                  <div className="grid grid-cols-1 gap-3">
                    <button onClick={confirmPayment} className="flex items-center gap-4 p-5 border-2 border-gray-50 rounded-[24px] hover:border-blue-500 transition-all group active:scale-[0.98] bg-white">
                      <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center font-black text-blue-600 text-xl shadow-sm">G</div>
                      <span className="flex-1 text-left font-black text-gray-700 tracking-tight">Google Pay</span>
                      <div className="w-5 h-5 border-2 border-gray-100 rounded-full group-hover:border-blue-500 group-hover:bg-blue-500"></div>
                    </button>
                    <button onClick={confirmPayment} className="flex items-center gap-4 p-5 border-2 border-gray-50 rounded-[24px] hover:border-purple-500 transition-all group active:scale-[0.98] bg-white">
                      <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center font-black text-purple-600 text-xl shadow-sm">P</div>
                      <span className="flex-1 text-left font-black text-gray-700 tracking-tight">PhonePe</span>
                      <div className="w-5 h-5 border-2 border-gray-100 rounded-full group-hover:border-purple-500 group-hover:bg-purple-500"></div>
                    </button>
                    <button onClick={confirmPayment} className="flex items-center gap-4 p-5 border-2 border-gray-50 rounded-[24px] hover:border-sky-400 transition-all group active:scale-[0.98] bg-white">
                      <div className="w-12 h-12 bg-sky-50 rounded-2xl flex items-center justify-center font-black text-sky-600 text-xl shadow-sm">Py</div>
                      <span className="flex-1 text-left font-black text-gray-700 tracking-tight">Paytm</span>
                      <div className="w-5 h-5 border-2 border-gray-100 rounded-full group-hover:border-sky-400 group-hover:bg-sky-400"></div>
                    </button>
                  </div>
                </div>
              </>
            ) : paymentStatus === 'processing' ? (
              <div className="py-16 text-center space-y-8">
                <div className="relative w-20 h-20 mx-auto">
                   <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
                   <div className="absolute inset-0 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <div>
                  <p className="text-xl font-black text-gray-800">{t.processing}</p>
                  <p className="text-[10px] text-gray-400 mt-2 font-bold uppercase tracking-widest italic">Authenticating Secure Link...</p>
                </div>
              </div>
            ) : (
              <div className="py-16 text-center space-y-8 animate-fadeIn">
                <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto scale-110 shadow-lg shadow-emerald-50">
                  <svg className="w-14 h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                </div>
                <div>
                  <p className="text-3xl font-black text-emerald-800 tracking-tight">{t.success}</p>
                  <p className="text-xs text-gray-500 mt-2 font-bold">Your booking lead is now live for drivers!</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
