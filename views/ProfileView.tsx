
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { VEHICLE_LABELS } from '../constants';

interface ProfileViewProps {
  user: User;
  language: 'en' | 'hi';
  onLogout: () => void;
  onUpdateUser: (user: User) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ user, language, onLogout, onUpdateUser }) => {
  const [showRecharge, setShowRecharge] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState('100');
  const [rechargeStatus, setRechargeStatus] = useState<'input' | 'processing' | 'success'>('input');

  const t = {
    title: language === 'en' ? 'My Profile' : 'मेरी प्रोफ़ाइल',
    wallet: language === 'en' ? 'Wallet Balance' : 'वॉलेट बैलेंस',
    phone: language === 'en' ? 'Mobile Number' : 'मोबाइल नंबर',
    email: language === 'en' ? 'Gmail / Email' : 'जीमेल / ईमेल',
    role: language === 'en' ? 'Account Type' : 'खाता प्रकार',
    vNum: language === 'en' ? 'Vehicle Number' : 'गाड़ी का नंबर',
    logout: language === 'en' ? 'Logout Securely' : 'सुरक्षित लॉगआउट',
    edit: language === 'en' ? 'Edit Profile' : 'प्रोफ़ाइल बदलें',
    verified: language === 'en' ? 'Verified Partner' : 'सत्यापित पार्टनर',
    addFunds: language === 'en' ? 'Add Funds' : 'पैसे जोड़ें',
    payVia: language === 'en' ? 'Pay via UPI' : 'UPI से भुगतान',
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
    }, 1800);
  };

  return (
    <div className="p-4 space-y-6 animate-fadeIn pb-24">
      <div className="flex items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 text-2xl font-bold overflow-hidden border-2 border-emerald-50">
          {user.selfieUrl ? <img src={user.selfieUrl} alt={user.name} className="w-full h-full object-cover" /> : user.name[0]}
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">{user.name}</h2>
          <div className="flex items-center gap-1 text-emerald-600 text-[10px] font-bold uppercase tracking-wider">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
            {t.verified}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-white p-5 rounded-3xl border border-gray-100 flex justify-between items-center shadow-sm">
          <div>
            <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">{t.wallet}</p>
            <p className="text-2xl font-black text-gray-800">₹{user.walletBalance}</p>
          </div>
          <button onClick={() => setShowRecharge(true)} className="bg-emerald-600 text-white px-5 py-2.5 rounded-2xl text-xs font-bold shadow-lg active:scale-95 transition-all">
            {t.addFunds}
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm divide-y divide-gray-50">
          <div className="p-4 flex justify-between items-center">
            <span className="text-xs text-gray-400 font-bold uppercase tracking-tighter">{t.phone}</span>
            <span className="text-sm font-bold text-gray-800">+91 {user.phone}</span>
          </div>
          <div className="p-4 flex justify-between items-center">
            <span className="text-xs text-gray-400 font-bold uppercase tracking-tighter">{t.role}</span>
            <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest">{user.role}</span>
          </div>
          {user.role === UserRole.DRIVER && (
            <div className="p-4 flex justify-between items-center">
              <span className="text-xs text-gray-400 font-bold uppercase tracking-tighter">{t.vNum}</span>
              <span className="text-sm font-mono font-black text-gray-800 tracking-wider">{user.vehicleNumber}</span>
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm divide-y divide-gray-50">
          <button onClick={onLogout} className="w-full p-6 text-center text-sm font-black text-red-500 hover:bg-red-50 transition-colors uppercase tracking-widest">
            {t.logout}
          </button>
        </div>
      </div>

      {showRecharge && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-end justify-center">
          <div className="bg-white w-full max-w-md rounded-t-[32px] p-6 pb-10 space-y-6 animate-slideInUp">
            {rechargeStatus === 'input' ? (
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-800">{t.addFunds}</h2>
                  <button onClick={() => setShowRecharge(false)} className="text-gray-400 p-2">&times;</button>
                </div>
                <div className="flex gap-2">
                  {['100', '500', '1000'].map(amt => (
                    <button key={amt} onClick={() => setRechargeAmount(amt)} className={`flex-1 py-3 rounded-xl border-2 font-bold ${rechargeAmount === amt ? 'bg-emerald-50 border-emerald-600 text-emerald-800' : 'bg-white border-gray-100 text-gray-400'}`}>₹{amt}</button>
                  ))}
                </div>
                <div className="space-y-3">
                  <button onClick={handleRecharge} className="w-full flex items-center gap-4 p-4 border rounded-2xl hover:border-emerald-600 transition-all group">
                    <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center font-bold text-emerald-600">U</div>
                    <span className="font-bold text-gray-700">Any UPI App</span>
                  </button>
                </div>
              </>
            ) : rechargeStatus === 'processing' ? (
              <div className="py-12 text-center space-y-6">
                <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-lg font-bold text-gray-700">Secure Payment Gateway...</p>
              </div>
            ) : (
              <div className="py-12 text-center space-y-6">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto scale-110">
                  <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                </div>
                <p className="text-2xl font-black text-emerald-800">Success!</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
