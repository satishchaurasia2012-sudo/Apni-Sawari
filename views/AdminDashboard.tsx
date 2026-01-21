
import React, { useState, useEffect } from 'react';
import { Lead, LeadStatus, SystemConfig, VehicleType, User, UserRole } from '../types';
import { VEHICLE_LABELS } from '../constants';

interface AdminDashboardProps {
  config: SystemConfig;
  leads: Lead[];
  users: User[];
  language: 'en' | 'hi';
  onUpdateConfig: (config: SystemConfig) => void;
  onUpdateLead: (lead: Lead) => void;
  onDeleteLead: (id: string) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (id: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  config, leads, users, language, onUpdateConfig, onUpdateLead, onDeleteLead, onUpdateUser, onDeleteUser
}) => {
  const [activeTab, setActiveTab] = useState<'settings' | 'leads' | 'users' | 'team'>('settings');
  const [userFilter, setUserFilter] = useState<UserRole>(UserRole.DRIVER);
  const [showAddTeam, setShowAddTeam] = useState(false);
  const [newMember, setNewMember] = useState({ name: '', phone: '', role: UserRole.STAFF });
  const [now, setNow] = useState(Date.now());
  const [topupUser, setTopupUser] = useState<User | null>(null);
  const [topupAmount, setTopupAmount] = useState('500');

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  const t = {
    settings: language === 'en' ? 'Service Fees' : 'सर्विस शुल्क',
    leads: language === 'en' ? 'Leads' : 'लीड्स',
    users: language === 'en' ? 'Users' : 'यूजर्स',
    team: language === 'en' ? 'Team' : 'टीम',
    drivers: language === 'en' ? 'Drivers' : 'ड्राइवर',
    customers: language === 'en' ? 'Customers' : 'ग्राहक',
    approve: language === 'en' ? 'Approve' : 'मंजूरी दें',
    block: language === 'en' ? 'Block' : 'ब्लॉक करें',
    wallet: language === 'en' ? 'Wallet' : 'वॉलेट',
    addCash: language === 'en' ? 'Add Balance' : 'बैलेंस जोड़ें',
    delete: language === 'en' ? 'Delete' : 'हटाएं',
    addMember: language === 'en' ? 'Add Team Member' : 'टीम सदस्य जोड़ें',
    internalTeam: language === 'en' ? 'Internal Management Team' : 'आंतरिक प्रबंधन टीम',
    revenue: language === 'en' ? 'Total Platform Revenue' : 'कुल प्लेटफ़ॉर्म कमाई',
    stats: language === 'en' ? 'Stats' : 'आंकड़े',
  };

  const totalRevenue = leads.reduce((sum, l) => {
    const genFee = l.generationFee || 0;
    const unlockFee = l.status !== LeadStatus.AVAILABLE ? (l.unlockFee || 0) : 0;
    return sum + genFee + unlockFee;
  }, 0);

  const updateGenerationFee = (vt: VehicleType, val: number) => {
    onUpdateConfig({
      ...config,
      generationFees: {
        ...config.generationFees,
        [vt]: val
      }
    });
  };

  const updateUnlockFee = (val: number) => {
    onUpdateConfig({ ...config, unlockFeePerVehicle: val });
  };

  const handleAddTeamMember = () => {
    if (!newMember.name || newMember.phone.length < 10) {
      alert('Please enter valid name and phone');
      return;
    }
    const member: User = {
      id: 'T-' + Math.random().toString(36).substr(2, 9),
      name: newMember.name,
      phone: newMember.phone,
      role: newMember.role,
      walletBalance: 0,
      isApproved: true,
    };
    onUpdateUser(member);
    setNewMember({ name: '', phone: '', role: UserRole.STAFF });
    setShowAddTeam(false);
  };

  const handleTopup = () => {
    if (!topupUser) return;
    const amount = parseInt(topupAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Enter valid amount');
      return;
    }
    onUpdateUser({ ...topupUser, walletBalance: (topupUser.walletBalance || 0) + amount });
    setTopupUser(null);
    setTopupAmount('500');
  };

  const handleReactivate = (lead: Lead) => {
    if (window.confirm(language === 'en' ? 'Re-activate this lead for other drivers?' : 'क्या इस लीड को दूसरे ड्राइवरों के लिए फिर से चालू करें?')) {
      onUpdateLead({ ...lead, status: LeadStatus.AVAILABLE, lockedBy: undefined, lockedAt: undefined });
    }
  };

  const getMinutesPassed = (timestamp?: number) => {
    if (!timestamp) return 0;
    return Math.floor((now - timestamp) / 60000);
  };

  const filteredUsers = users.filter(u => u.role === userFilter);
  const teamMembers = users.filter(u => [UserRole.ADMIN, UserRole.PARTNER, UserRole.STAFF].includes(u.role));

  const RoleBadge = ({ role }: { role: UserRole }) => {
    const styles: Record<string, string> = {
      [UserRole.ADMIN]: 'bg-amber-100 text-amber-700',
      [UserRole.PARTNER]: 'bg-purple-100 text-purple-700',
      [UserRole.STAFF]: 'bg-blue-100 text-blue-700',
    };
    return (
      <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter ${styles[role] || 'bg-gray-100'}`}>
        {role}
      </span>
    );
  };

  return (
    <div className="p-4 space-y-4 pb-20">
      {/* Platform Overview */}
      <div className="bg-emerald-900 text-white rounded-[32px] p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 20 20"><path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" /></svg>
        </div>
        <p className="text-[10px] font-black uppercase tracking-[3px] opacity-60 mb-1">{t.revenue}</p>
        <h2 className="text-4xl font-black">₹{totalRevenue.toLocaleString()}</h2>
        <div className="flex gap-4 mt-4 text-[9px] font-bold uppercase tracking-widest opacity-80">
          <span>{leads.length} Leads</span>
          <span>•</span>
          <span>{users.length} Users</span>
        </div>
      </div>

      <div className="flex bg-gray-200 p-1 rounded-2xl sticky top-0 z-10 shadow-sm">
        <button onClick={() => setActiveTab('settings')} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${activeTab === 'settings' ? 'bg-white shadow text-emerald-700' : 'text-gray-500'}`}>{t.settings}</button>
        <button onClick={() => setActiveTab('leads')} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${activeTab === 'leads' ? 'bg-white shadow text-emerald-700' : 'text-gray-500'}`}>{t.leads}</button>
        <button onClick={() => setActiveTab('users')} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${activeTab === 'users' ? 'bg-white shadow text-emerald-700' : 'text-gray-500'}`}>{t.users}</button>
        <button onClick={() => setActiveTab('team')} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${activeTab === 'team' ? 'bg-white shadow text-emerald-700' : 'text-gray-500'}`}>{t.team}</button>
      </div>

      {activeTab === 'settings' ? (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-widest">Lead Generation Fees (Customer)</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-600">Car (Four Wheeler)</span>
                <input type="number" value={config.generationFees[VehicleType.FOUR_WHEELER]} onChange={e => updateGenerationFee(VehicleType.FOUR_WHEELER, Number(e.target.value))} className="w-20 p-2 bg-gray-50 border-none rounded-xl text-center font-bold" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-600">Auto Rickshaw</span>
                <input type="number" value={config.generationFees[VehicleType.AUTO]} onChange={e => updateGenerationFee(VehicleType.AUTO, Number(e.target.value))} className="w-20 p-2 bg-gray-50 border-none rounded-xl text-center font-bold" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-600">Battery Auto</span>
                <input type="number" value={config.generationFees[VehicleType.BATTERY_AUTO]} onChange={e => updateGenerationFee(VehicleType.BATTERY_AUTO, Number(e.target.value))} className="w-20 p-2 bg-gray-50 border-none rounded-xl text-center font-bold" />
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-widest">Lead Unlock Fee (Driver)</h3>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-600">Per Vehicle Unlock</span>
              <input type="number" value={config.unlockFeePerVehicle} onChange={e => updateUnlockFee(Number(e.target.value))} className="w-20 p-2 bg-gray-50 border-none rounded-xl text-center font-bold" />
            </div>
          </div>
          <p className="text-[10px] text-gray-400 px-4 italic text-center leading-relaxed">System-calculated trip fares are disabled. Direct negotiation enabled.</p>
        </div>
      ) : activeTab === 'leads' ? (
        <div className="space-y-3 animate-fadeIn">
          {leads.map(lead => {
            const minutesSinceLock = getMinutesPassed(lead.lockedAt);
            const canReactivate = lead.status === LeadStatus.LOCKED && minutesSinceLock >= 20;
            return (
              <div key={lead.id} className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-black text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-lg text-[10px]">#{lead.id}</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase ${lead.status === LeadStatus.AVAILABLE ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {lead.status} {lead.status === LeadStatus.LOCKED ? `(${minutesSinceLock}m)` : ''}
                  </span>
                </div>
                <div className="font-bold text-gray-800 text-xs">{lead.pickupArea} ➔ {lead.dropArea}</div>
                <div className="flex justify-between text-[10px] text-gray-400 font-bold uppercase">
                  <span>{VEHICLE_LABELS[lead.vehicleType][language]} ({lead.quantity}x)</span>
                  <span className="text-emerald-600">₹{lead.generationFee} Paid</span>
                </div>
                <div className="flex gap-2 pt-2 border-t border-gray-50">
                  <button onClick={() => { if(window.confirm('Delete Lead?')) onDeleteLead(lead.id)}} className="flex-1 py-2 text-red-500 text-[10px] font-bold border border-red-50 rounded-xl uppercase tracking-tighter">Remove</button>
                  {canReactivate && <button onClick={() => handleReactivate(lead)} className="flex-1 bg-orange-600 text-white text-[10px] font-bold py-2 rounded-xl animate-pulse uppercase tracking-tighter">Re-activate</button>}
                </div>
              </div>
            );
          })}
        </div>
      ) : activeTab === 'users' ? (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex gap-2 bg-gray-100 p-1 rounded-2xl">
             <button onClick={() => setUserFilter(UserRole.DRIVER)} className={`flex-1 py-2 text-[10px] font-bold rounded-xl transition-all ${userFilter === UserRole.DRIVER ? 'bg-emerald-600 text-white' : 'text-gray-500'}`}>{t.drivers}</button>
             <button onClick={() => setUserFilter(UserRole.CUSTOMER)} className={`flex-1 py-2 text-[10px] font-bold rounded-xl transition-all ${userFilter === UserRole.CUSTOMER ? 'bg-emerald-600 text-white' : 'text-gray-500'}`}>{t.customers}</button>
          </div>
          <div className="space-y-3">
             {filteredUsers.map(user => (
               <div key={user.id} className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col gap-3">
                 <div className="flex gap-3">
                   <div className="w-12 h-12 bg-gray-50 rounded-2xl overflow-hidden flex items-center justify-center">
                     {user.selfieUrl ? <img src={user.selfieUrl} className="w-full h-full object-cover" /> : <span className="text-gray-300 font-bold text-xl">{user.name[0]}</span>}
                   </div>
                   <div className="flex-1">
                      <h4 className="font-bold text-gray-800 text-sm leading-tight">{user.name}</h4>
                      <p className="text-[10px] text-gray-400 font-bold">{user.phone}</p>
                   </div>
                   <div className="text-right">
                      <p className="text-[8px] text-gray-400 font-bold uppercase">{t.wallet}</p>
                      <p className="text-xs font-black text-emerald-700">₹{user.walletBalance}</p>
                   </div>
                 </div>
                 <div className="flex gap-2 pt-2 border-t border-gray-50">
                    <button onClick={() => setTopupUser(user)} className="flex-1 py-2 text-[10px] font-bold bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
                      {t.addCash}
                    </button>
                    {user.role === UserRole.DRIVER && (
                      <button onClick={() => onUpdateUser({...user, isApproved: !user.isApproved})} className={`flex-1 py-2 text-[10px] font-bold rounded-xl ${user.isApproved ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>{user.isApproved ? t.block : t.approve}</button>
                    )}
                    <button onClick={() => { if(window.confirm('Delete User?')) onDeleteUser(user.id)}} className="flex-1 py-2 text-[10px] font-bold text-red-400 rounded-xl border border-red-50">Delete</button>
                 </div>
               </div>
             ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-gray-800 text-sm uppercase tracking-widest">{t.internalTeam}</h3>
            <button onClick={() => setShowAddTeam(true)} className="bg-emerald-600 text-white text-[10px] font-bold px-4 py-2 rounded-xl">+ {t.addMember}</button>
          </div>
          <div className="space-y-3">
             {teamMembers.map(member => (
               <div key={member.id} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
                 <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center font-bold text-emerald-700">{member.name[0]}</div>
                 <div className="flex-1">
                   <div className="flex items-center gap-2">
                     <h4 className="font-bold text-gray-800 text-sm leading-none">{member.name}</h4>
                     <RoleBadge role={member.role} />
                   </div>
                   <p className="text-[10px] text-gray-400 font-bold mt-1">{member.phone}</p>
                 </div>
                 {member.role !== UserRole.ADMIN && (
                   <button onClick={() => { if(window.confirm('Remove team member?')) onDeleteUser(member.id)}} className="text-red-400 p-2"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                 )}
               </div>
             ))}
          </div>
          {showAddTeam && (
            <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-6 backdrop-blur-sm">
              <div className="bg-white w-full rounded-[40px] p-8 shadow-2xl">
                <h3 className="text-xl font-bold text-gray-900 mb-6">{t.addMember}</h3>
                <div className="space-y-4">
                  <input placeholder="Full Name" value={newMember.name} onChange={e => setNewMember({...newMember, name: e.target.value})} className="w-full p-4 bg-gray-50 rounded-2xl outline-none font-bold" />
                  <input placeholder="Phone Number" value={newMember.phone} maxLength={10} onChange={e => setNewMember({...newMember, phone: e.target.value.replace(/\D/g, '')})} className="w-full p-4 bg-gray-50 rounded-2xl outline-none font-bold" />
                  <select value={newMember.role} onChange={e => setNewMember({...newMember, role: e.target.value as UserRole})} className="w-full p-4 bg-gray-50 rounded-2xl outline-none font-bold appearance-none text-gray-500">
                    <option value={UserRole.STAFF}>Manager / Staff</option>
                    <option value={UserRole.PARTNER}>Business Partner</option>
                  </select>
                </div>
                <div className="flex gap-3 mt-8">
                  <button onClick={() => setShowAddTeam(false)} className="flex-1 py-4 text-gray-400 font-bold uppercase text-xs">Cancel</button>
                  <button onClick={handleAddTeamMember} className="flex-2 bg-emerald-600 text-white py-4 px-8 rounded-2xl font-bold uppercase text-xs">Add Member</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Manual Topup Modal */}
      {topupUser && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white w-full rounded-[40px] p-8 shadow-2xl animate-scaleIn">
            <h3 className="text-xl font-black text-gray-900 mb-2">Adjust Balance</h3>
            <p className="text-xs text-gray-400 mb-6 font-bold uppercase">User: {topupUser.name}</p>
            <div className="space-y-4">
               <div className="grid grid-cols-3 gap-2">
                 {['100', '200', '500'].map(amt => (
                   <button key={amt} onClick={() => setTopupAmount(amt)} className={`py-3 rounded-xl border-2 font-black ${topupAmount === amt ? 'bg-emerald-50 border-emerald-600 text-emerald-800' : 'bg-gray-50 border-gray-50 text-gray-400'}`}>₹{amt}</button>
                 ))}
               </div>
               <input 
                type="number" 
                value={topupAmount} 
                onChange={e => setTopupAmount(e.target.value)} 
                className="w-full p-5 bg-gray-100 rounded-2xl outline-none font-black text-2xl text-center text-emerald-700" 
                placeholder="0"
               />
               <p className="text-[10px] text-gray-400 text-center font-bold">This will increase the user's current balance (₹{topupUser.walletBalance})</p>
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={() => setTopupUser(null)} className="flex-1 py-4 text-gray-400 font-bold uppercase text-xs">Cancel</button>
              <button onClick={handleTopup} className="flex-2 bg-emerald-600 text-white py-4 px-8 rounded-2xl font-black uppercase text-xs shadow-lg shadow-emerald-100">Add Funds</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
