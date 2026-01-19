
import React, { useState, useEffect } from 'react';
import { User, Lead, LeadStatus, SystemConfig, LeadType, LocationType } from '../types';
import { VEHICLE_LABELS, VEHICLE_ICONS } from '../constants';

interface DriverDashboardProps {
  user: User;
  config: SystemConfig;
  leads: Lead[];
  language: 'en' | 'hi';
  onUpdateLead: (lead: Lead) => void;
  onUpdateUser: (user: User) => void;
}

const getIcon = (type: LocationType) => {
  switch (type) {
    case LocationType.HOME: return '🏠';
    case LocationType.OFFICE: return '🏢';
    case LocationType.SHOP: return '🛍️';
    case LocationType.STATION: return '🚉';
    default: return '📍';
  }
};

const LeadTimer: React.FC<{ lockedAt?: number; isConfirmed?: boolean; language: 'en' | 'hi' }> = ({ lockedAt, isConfirmed, language }) => {
  const [timeLeft, setTimeLeft] = useState<string>('');
  useEffect(() => {
    if (!lockedAt || isConfirmed) return;
    const interval = setInterval(() => {
      const diff = 20 * 60000 - (Date.now() - lockedAt);
      if (diff <= 0) { setTimeLeft('00:00'); clearInterval(interval); }
      else {
        const mins = Math.floor(diff / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        setTimeLeft(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lockedAt, isConfirmed]);
  if (isConfirmed) return null;
  return (
    <div className="text-[10px] font-bold px-2 py-1 rounded-full border bg-red-50 border-red-200 text-red-600 animate-pulse">
      {language === 'en' ? 'Confirm within' : 'डील पक्की करें'}: {timeLeft}
    </div>
  );
};

export const DriverDashboard: React.FC<DriverDashboardProps> = ({ 
  user, config, leads, language, onUpdateLead, onUpdateUser 
}) => {
  const [activeTab, setActiveTab] = useState<'available' | 'my-leads'>('available');
  const [showRecharge, setShowRecharge] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState('100');
  const [rechargeStatus, setRechargeStatus] = useState<'input' | 'processing' | 'success'>('input');

  const t = {
    wallet: language === 'en' ? 'Prepaid Wallet' : 'प्रीपेड वॉलेट',
    available: language === 'en' ? 'Available Leads' : 'उपलब्ध लीड्स',
    myLeads: language === 'en' ? 'My Purchases' : 'मेरी खरीदारी',
    addBalance: language === 'en' ? 'Add Balance' : 'बैलेंस जोड़ें',
    buyLead: language === 'en' ? 'Buy Lead' : 'लीड खरीदें',
    fee: language === 'en' ? 'Unlock Fee' : 'अनलॉक शुल्क',
    negotiable: language === 'en' ? 'Fare: Direct Settlement' : 'किराया: सीधे तय करें',
    confirm: language === 'en' ? 'Confirm Deal' : 'डील पक्की करें',
    confirmed: language === 'en' ? 'Deal Confirmed' : 'डील पक्की है',
    selectAmount: language === 'en' ? 'Select Recharge Amount' : 'रिचार्ज राशि चुनें',
    payVia: language === 'en' ? 'Pay via UPI' : 'UPI से भुगतान करें',
  };

  const availableLeads = leads.filter(l => l.status === LeadStatus.AVAILABLE);
  const myLeads = leads.filter(l => l.lockedBy === user.id);

  const handleBuyLead = (lead: Lead) => {
    if (user.walletBalance < lead.unlockFee) {
      alert(language === 'en' ? 'Insufficient balance' : 'बैलेंस कम है');
      setShowRecharge(true);
      return;
    }
    const updatedLead: Lead = { ...lead, status: LeadStatus.LOCKED, lockedBy: user.id, lockedAt: Date.now(), isConfirmed: false, assignedVehicleNumber: user.vehicleNumber, assignedDriverName: user.name };
    onUpdateLead(updatedLead);
    onUpdateUser({ ...user, walletBalance: user.walletBalance - lead.unlockFee });
  };

  const handleConfirmLead = (lead: Lead) => {
    onUpdateLead({ ...lead, isConfirmed: true });
    alert(language === 'en' ? 'Deal Confirmed!' : 'डील पक्की हो गई!');
  };

  const handleRecharge = () => {
    setRechargeStatus('processing');
    setTimeout(() => {
      setRechargeStatus('success');
      setTimeout(() => {
        onUpdateUser({ ...user, walletBalance: user.walletBalance + Number(rechargeAmount) });
        setShowRecharge(false);
        setRechargeStatus('input');
      }, 1500);
    }, 2000);
  };

  return (
    <div className="p-4 space-y-4 pb-24">
      <div className="bg-emerald-700 rounded-2xl p-5 text-white shadow-lg">
        <p className="text-xs opacity-80 mb-1 uppercase tracking-widest">{t.wallet}</p>
        <div className="flex justify-between items-end">
          <span className="text-3xl font-bold">₹{user.walletBalance}</span>
          <button onClick={() => setShowRecharge(true)} className="bg-white text-emerald-700 text-xs px-4 py-2 rounded-xl font-bold shadow-md">+ {t.addBalance}</button>
        </div>
      </div>

      <div className="flex gap-2 border-b">
        <button onClick={() => setActiveTab('available')} className={`pb-2 px-2 text-sm font-bold ${activeTab === 'available' ? 'border-b-2 border-emerald-600 text-emerald-700' : 'text-gray-400'}`}>{t.available} ({availableLeads.length})</button>
        <button onClick={() => setActiveTab('my-leads')} className={`pb-2 px-2 text-sm font-bold ${activeTab === 'my-leads' ? 'border-b-2 border-emerald-600 text-emerald-700' : 'text-gray-400'}`}>{t.myLeads} ({myLeads.length})</button>
      </div>

      <div className="space-y-4">
        {activeTab === 'available' ? availableLeads.map(lead => (
          <div key={lead.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <div className="text-emerald-700 scale-75 -ml-1">{VEHICLE_ICONS[lead.vehicleType]}</div>
              <p className="text-[9px] text-emerald-600 font-black uppercase tracking-tighter">{t.negotiable}</p>
            </div>
            <div className="text-sm font-bold text-gray-800">{lead.pickupArea} → {lead.dropArea}</div>
            <button onClick={() => handleBuyLead(lead)} className="w-full bg-orange-600 text-white py-3 rounded-xl font-bold flex justify-between px-4 items-center">
              <span>{t.buyLead}</span>
              <span className="bg-white/20 px-2 py-0.5 rounded text-xs">₹{lead.unlockFee}</span>
            </button>
          </div>
        )) : myLeads.map(lead => (
          <div key={lead.id} className="bg-white p-4 rounded-2xl shadow-sm border border-emerald-100 space-y-3">
            <div className="flex justify-between items-center">
              <span className={`text-[10px] font-bold px-2 rounded-full uppercase ${lead.isConfirmed ? 'text-emerald-600 bg-emerald-50' : 'text-orange-600 bg-orange-50'}`}>{lead.isConfirmed ? t.confirmed : 'Pending'}</span>
              <LeadTimer lockedAt={lead.lockedAt} isConfirmed={lead.isConfirmed} language={language} />
            </div>
            <div className="text-sm font-bold">{lead.pickupLocation} → {lead.dropLocation}</div>
            <a href={`tel:${lead.customerPhone}`} className="w-full bg-emerald-600 text-white p-4 rounded-xl flex items-center justify-between shadow-md">
              <span className="font-mono font-bold tracking-widest">{lead.customerPhone}</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
            </a>
            {!lead.isConfirmed && <button onClick={() => handleConfirmLead(lead)} className="w-full bg-emerald-700 text-white py-4 rounded-xl font-bold">Confirm Deal</button>}
          </div>
        ))}
      </div>

      {showRecharge && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-end justify-center">
          <div className="bg-white w-full max-w-md rounded-t-[32px] p-6 pb-10 space-y-6 animate-slideInUp">
            {rechargeStatus === 'input' ? (
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-800">{t.addBalance}</h2>
                  <button onClick={() => setShowRecharge(false)} className="text-gray-400 p-2">&times;</button>
                </div>
                <div className="flex gap-2">
                  {['100', '200', '500'].map(amt => (
                    <button key={amt} onClick={() => setRechargeAmount(amt)} className={`flex-1 py-3 rounded-xl border-2 font-bold ${rechargeAmount === amt ? 'bg-emerald-50 border-emerald-600 text-emerald-800' : 'bg-white border-gray-100 text-gray-400'}`}>₹{amt}</button>
                  ))}
                </div>
                <div className="space-y-3">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t.payVia}</p>
                  <button onClick={handleRecharge} className="w-full flex items-center gap-4 p-4 border rounded-2xl border-blue-100 hover:border-blue-500 transition-all">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center font-bold text-blue-600">G</div>
                    <span className="font-bold text-gray-700">Google Pay</span>
                  </button>
                  <button onClick={handleRecharge} className="w-full flex items-center gap-4 p-4 border rounded-2xl border-purple-100 hover:border-purple-500 transition-all">
                    <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center font-bold text-purple-600">P</div>
                    <span className="font-bold text-gray-700">PhonePe</span>
                  </button>
                </div>
              </>
            ) : rechargeStatus === 'processing' ? (
              <div className="py-12 text-center space-y-6">
                <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-lg font-bold text-gray-700">Connecting to UPI...</p>
              </div>
            ) : (
              <div className="py-12 text-center space-y-6">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                </div>
                <p className="text-2xl font-black text-emerald-800">Wallet Updated!</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
