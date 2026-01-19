
import React, { useState, useEffect, useMemo } from 'react';
import { User, Lead, UserRole, SystemConfig, LeadStatus } from './types';
import { INITIAL_CONFIG } from './constants';
import { CustomerDashboard } from './views/CustomerDashboard';
import { DriverDashboard } from './views/DriverDashboard';
import { AdminDashboard } from './views/AdminDashboard';
import { Login } from './views/Login';
import { LanguageToggle } from './components/LanguageToggle';
import { HistoryView } from './views/HistoryView';
import { ProfileView } from './views/ProfileView';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [config, setConfig] = useState<SystemConfig>(INITIAL_CONFIG);
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'profile'>('home');

  // Load initial data
  useEffect(() => {
    const savedLeads = localStorage.getItem('ls_leads');
    const savedConfig = localStorage.getItem('ls_config');
    const savedUser = localStorage.getItem('ls_user');
    const savedAllUsers = localStorage.getItem('ls_all_users');
    
    if (savedLeads) setLeads(JSON.parse(savedLeads));
    if (savedConfig) setConfig(JSON.parse(savedConfig));
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
    if (savedAllUsers) setAllUsers(JSON.parse(savedAllUsers));
  }, []);

  // Background check for Lead Auto-Regeneration (20 mins rule)
  useEffect(() => {
    const checkInterval = setInterval(() => {
      const now = Date.now();
      let hasChanges = false;
      
      const updatedLeads = leads.map(lead => {
        if (lead.status === LeadStatus.LOCKED && !lead.isConfirmed && lead.lockedAt) {
          const minutesPassed = (now - lead.lockedAt) / 60000;
          if (minutesPassed >= 20) {
            hasChanges = true;
            return {
              ...lead,
              status: LeadStatus.AVAILABLE,
              lockedBy: undefined,
              lockedAt: undefined,
              isConfirmed: false
            };
          }
        }
        return lead;
      });

      if (hasChanges) {
        setLeads(updatedLeads);
      }
    }, 10000);

    return () => clearInterval(checkInterval);
  }, [leads]);

  // Save data on change
  useEffect(() => {
    localStorage.setItem('ls_leads', JSON.stringify(leads));
    localStorage.setItem('ls_config', JSON.stringify(config));
    localStorage.setItem('ls_all_users', JSON.stringify(allUsers));
  }, [leads, config, allUsers]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('ls_user', JSON.stringify(user));
    
    // Update global user registry
    setAllUsers(prev => {
      const exists = prev.find(u => u.phone === user.phone);
      if (exists) {
        return prev.map(u => u.phone === user.phone ? { ...u, ...user } : u);
      }
      return [...prev, user];
    });
    
    setActiveTab('home');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('ls_user');
    setActiveTab('home');
  };

  const handleAddLead = (newLead: Lead) => {
    setLeads([newLead, ...leads]);
  };

  const handleUpdateLead = (updatedLead: Lead) => {
    setLeads(leads.map(l => l.id === updatedLead.id ? updatedLead : l));
  };

  const handleDeleteLead = (id: string) => {
    setLeads(leads.filter(l => l.id !== id));
  };

  const handleUpdateUser = (updatedUser: User) => {
    if (currentUser?.id === updatedUser.id) {
      setCurrentUser(updatedUser);
      localStorage.setItem('ls_user', JSON.stringify(updatedUser));
    }
    // Update registry
    setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  const handleDeleteUser = (id: string) => {
    setAllUsers(prev => prev.filter(u => u.id !== id));
  };

  const renderContent = () => {
    if (!currentUser) return <Login onLogin={handleLogin} language={language} />;
    
    if (currentUser.role === UserRole.ADMIN) {
      return (
        <AdminDashboard 
          config={config} 
          leads={leads} 
          users={allUsers}
          language={language} 
          onUpdateConfig={setConfig}
          onUpdateLead={handleUpdateLead}
          onDeleteLead={handleDeleteLead}
          onUpdateUser={handleUpdateUser}
          onDeleteUser={handleDeleteUser}
        />
      );
    }

    switch (activeTab) {
      case 'history':
        return <HistoryView user={currentUser} leads={leads} language={language} />;
      case 'profile':
        return <ProfileView user={currentUser} language={language} onLogout={handleLogout} onUpdateUser={handleUpdateUser} />;
      case 'home':
      default:
        return currentUser.role === UserRole.CUSTOMER ? (
          <CustomerDashboard 
            user={currentUser} 
            config={config} 
            leads={leads} 
            language={language} 
            onAddLead={handleAddLead}
            onUpdateUser={handleUpdateUser}
          />
        ) : (
          <DriverDashboard 
            user={currentUser} 
            config={config} 
            leads={leads} 
            language={language} 
            onUpdateLead={handleUpdateLead}
            onUpdateUser={handleUpdateUser}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col max-w-md mx-auto relative overflow-hidden shadow-2xl">
      <header className="bg-emerald-700 text-white p-4 flex justify-between items-center sticky top-0 z-50">
        <div>
          <h1 className="text-xl font-bold">Apni Sawari</h1>
          <p className="text-[10px] opacity-80 uppercase tracking-widest">Lead Platform</p>
        </div>
        <div className="flex items-center gap-2">
          <LanguageToggle language={language} onToggle={setLanguage} />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-20">
        {renderContent()}
      </main>

      {currentUser && currentUser.role !== UserRole.ADMIN && (
        <footer className="bg-white border-t p-2 fixed bottom-0 left-0 right-0 max-w-md mx-auto flex justify-around text-[10px] font-bold uppercase tracking-tighter">
           <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center gap-1 p-2 flex-1 transition-all ${activeTab === 'home' ? 'text-emerald-700 scale-110' : 'text-gray-400'}`}>
             <svg className="w-6 h-6" fill={activeTab === 'home' ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
             <span>{language === 'en' ? 'Home' : 'होम'}</span>
           </button>
           <button onClick={() => setActiveTab('history')} className={`flex flex-col items-center gap-1 p-2 flex-1 transition-all ${activeTab === 'history' ? 'text-emerald-700 scale-110' : 'text-gray-400'}`}>
             <svg className="w-6 h-6" fill={activeTab === 'history' ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
             <span>{language === 'en' ? 'History' : 'इतिहास'}</span>
           </button>
           <button onClick={() => setActiveTab('profile')} className={`flex flex-col items-center gap-1 p-2 flex-1 transition-all ${activeTab === 'profile' ? 'text-emerald-700 scale-110' : 'text-gray-400'}`}>
             <svg className="w-6 h-6" fill={activeTab === 'profile' ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
             <span>{language === 'en' ? 'Profile' : 'प्रोफ़ाइल'}</span>
           </button>
        </footer>
      )}
    </div>
  );
};

export default App;
