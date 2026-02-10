import React, { useEffect, useState } from 'react';
import { User, Withdrawal, AdConfig } from '../types';
import { getAllUsers, getAllWithdrawals, updateWithdrawalStatus, getAdConfig, updateAdConfig, deleteUser } from '../services/mockFirebase';
import { Users, CreditCard, Check, X, Loader2, Smartphone, Mail, Search, Trash2, Megaphone, Save, Link as LinkIcon, Image as ImageIcon, LayoutTemplate } from 'lucide-react';

const AdminScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'withdrawals' | 'ads'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [adConfig, setAdConfig] = useState<AdConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);
  
  // Filters
  const [userSearch, setUserSearch] = useState('');
  const [withdrawalFilter, setWithdrawalFilter] = useState<'all' | 'pending' | 'processed'>('all');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersData, withdrawalsData, adConfigData] = await Promise.all([
        getAllUsers(),
        getAllWithdrawals(),
        getAdConfig()
      ]);
      setUsers(usersData);
      setWithdrawals(withdrawalsData.reverse()); // Newest first
      setAdConfig(adConfigData);
    } catch (error) {
      console.error("Failed to fetch admin data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleWithdrawalAction = async (id: string, status: 'approved' | 'rejected') => {
    setActionLoading(id);
    try {
      await updateWithdrawalStatus(id, status);
      await fetchData(); // Refresh data
    } catch (error) {
      console.error("Action failed", error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    
    setActionLoading(userId);
    try {
      await deleteUser(userId);
      await fetchData();
    } catch (error) {
      console.error("Delete failed", error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleSaveAdConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adConfig) return;
    
    setSaveLoading(true);
    try {
      await updateAdConfig(adConfig);
      alert("Settings updated successfully!");
    } catch (error) {
      console.error("Failed to save config", error);
      alert("Failed to save.");
    } finally {
      setSaveLoading(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.deviceId.includes(userSearch)
  );

  const filteredWithdrawals = withdrawals.filter(w => {
    if (withdrawalFilter === 'all') return true;
    if (withdrawalFilter === 'pending') return w.status === 'pending';
    if (withdrawalFilter === 'processed') return w.status !== 'pending';
    return true;
  });

  const pendingCount = withdrawals.filter(w => w.status === 'pending').length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin mb-2" />
        <p>Loading Admin Data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
           <div className="flex items-center space-x-2 text-slate-400 mb-1">
             <Users className="w-4 h-4" />
             <span className="text-xs font-bold uppercase">Total Users</span>
           </div>
           <p className="text-2xl font-bold text-white">{users.length}</p>
        </div>
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
           <div className="flex items-center space-x-2 text-slate-400 mb-1">
             <CreditCard className="w-4 h-4" />
             <span className="text-xs font-bold uppercase">Pending Payouts</span>
           </div>
           <p className="text-2xl font-bold text-yellow-400">{pendingCount}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 bg-slate-900 p-1 rounded-lg border border-slate-800">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex-1 py-2 px-1 rounded-md text-xs sm:text-sm font-medium transition-all flex items-center justify-center space-x-1 sm:space-x-2 ${
            activeTab === 'users' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Users</span>
        </button>
        <button
          onClick={() => setActiveTab('withdrawals')}
          className={`flex-1 py-2 px-1 rounded-md text-xs sm:text-sm font-medium transition-all flex items-center justify-center space-x-1 sm:space-x-2 ${
            activeTab === 'withdrawals' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Payouts</span>
        </button>
        <button
          onClick={() => setActiveTab('ads')}
          className={`flex-1 py-2 px-1 rounded-md text-xs sm:text-sm font-medium transition-all flex items-center justify-center space-x-1 sm:space-x-2 ${
            activeTab === 'ads' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          <span>Config</span>
        </button>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {activeTab === 'users' && (
          <div className="space-y-3">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search by name, email, or device ID..." 
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>

            {filteredUsers.map((u) => (
              <div key={u.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col space-y-2 group">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-white flex items-center gap-2">
                        {u.name}
                        {u.email === 'admin@coinclick.com' && <span className="text-[10px] bg-purple-500 px-1.5 rounded text-white">ADMIN</span>}
                    </h3>
                    <div className="flex items-center text-xs text-slate-400 mt-1 space-x-2">
                       <Mail className="w-3 h-3" />
                       <span>{u.email}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20 mb-2 inline-block">
                        <span className="text-purple-400 font-mono font-bold">{u.balance.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-700/50 flex items-center justify-between">
                    <div className="flex items-center text-xs text-slate-500 space-x-2">
                        <Smartphone className="w-3 h-3" />
                        <span className="font-mono">ID: {u.deviceId}</span>
                    </div>
                    {u.email !== 'admin@coinclick.com' && (
                        <button 
                            onClick={() => handleDeleteUser(u.id)}
                            disabled={!!actionLoading}
                            className="text-red-500 hover:text-red-400 p-1.5 hover:bg-red-500/10 rounded-lg transition-colors"
                            title="Remove User"
                        >
                            {actionLoading === u.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <Trash2 className="w-4 h-4" />}
                        </button>
                    )}
                </div>
              </div>
            ))}
            {filteredUsers.length === 0 && <p className="text-center text-slate-500 py-8">No users found.</p>}
          </div>
        )}

        {activeTab === 'withdrawals' && (
          <div className="space-y-3">
            {/* Filter Pills */}
            <div className="flex space-x-2 overflow-x-auto pb-2">
               {(['all', 'pending', 'processed'] as const).map((filter) => (
                 <button
                   key={filter}
                   onClick={() => setWithdrawalFilter(filter)}
                   className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize transition-colors ${
                     withdrawalFilter === filter 
                       ? 'bg-purple-600 text-white' 
                       : 'bg-slate-800 text-slate-400 border border-slate-700'
                   }`}
                 >
                   {filter}
                 </button>
               ))}
            </div>

            {filteredWithdrawals.map((w) => (
              <div key={w.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col relative overflow-hidden">
                {/* Status Strip */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                  w.status === 'pending' ? 'bg-yellow-500' :
                  w.status === 'approved' ? 'bg-green-500' : 'bg-red-500'
                }`} />
                
                <div className="pl-3">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                       <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          w.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                          w.status === 'approved' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                       }`}>
                         {w.status}
                       </span>
                       <p className="text-sm text-slate-400 mt-2">To: <span className="text-white font-medium">{w.method}</span></p>
                       <p className="text-xs text-slate-500 break-all">{w.details}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-xl font-bold text-white">{w.amount.toLocaleString()}</p>
                       <p className="text-[10px] text-slate-500">{new Date(w.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  
                  {w.status === 'pending' && (
                    <div className="flex space-x-3 mt-4 pt-3 border-t border-slate-700/50">
                      <button 
                        disabled={!!actionLoading}
                        onClick={() => handleWithdrawalAction(w.id, 'approved')}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-bold text-xs flex items-center justify-center space-x-1 transition-colors disabled:opacity-50"
                      >
                         {actionLoading === w.id ? <Loader2 className="w-3 h-3 animate-spin"/> : <Check className="w-3 h-3" />}
                         <span>Approve</span>
                      </button>
                      <button 
                        disabled={!!actionLoading}
                        onClick={() => handleWithdrawalAction(w.id, 'rejected')}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-bold text-xs flex items-center justify-center space-x-1 transition-colors disabled:opacity-50"
                      >
                         {actionLoading === w.id ? <Loader2 className="w-3 h-3 animate-spin"/> : <X className="w-3 h-3" />}
                         <span>Reject</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
             {filteredWithdrawals.length === 0 && <p className="text-center text-slate-500 py-8">No withdrawals found matching filters.</p>}
          </div>
        )}

        {activeTab === 'ads' && adConfig && (
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Megaphone className="w-5 h-5 text-purple-500" />
                        App Configuration
                    </h3>
                </div>

                <form onSubmit={handleSaveAdConfig} className="space-y-6">
                    <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                        <div>
                            <span className="text-white font-medium block">System Status</span>
                            <span className="text-slate-400 text-xs">Enable or disable earning tasks</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setAdConfig({...adConfig, adsEnabled: !adConfig.adsEnabled})}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${adConfig.adsEnabled ? 'bg-green-500' : 'bg-slate-600'}`}
                        >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${adConfig.adsEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>
                    
                    {/* Earn Link Section */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-300 flex items-center gap-2">
                            <LinkIcon className="w-4 h-4 text-purple-400" />
                            Earning Link URL
                        </label>
                        <input
                            type="url"
                            value={adConfig.earnLink}
                            onChange={(e) => setAdConfig({...adConfig, earnLink: e.target.value})}
                            placeholder="https://example.com/shortlink"
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white font-mono text-xs focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                        <p className="text-[10px] text-slate-500">
                            The destination users are redirected to when they click "Open Link".
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1 flex items-center gap-2">
                                <LayoutTemplate className="w-4 h-4 text-purple-400" />
                                Top Banner Script
                            </label>
                            <textarea
                                value={adConfig.topBannerScript}
                                onChange={(e) => setAdConfig({...adConfig, topBannerScript: e.target.value})}
                                placeholder="Paste your HTML or Image URL here..."
                                rows={4}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white font-mono text-xs focus:ring-2 focus:ring-purple-500 outline-none resize-y"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1 flex items-center gap-2">
                                <ImageIcon className="w-4 h-4 text-purple-400" />
                                Bottom Banner Script
                            </label>
                            <textarea
                                value={adConfig.bottomBannerScript}
                                onChange={(e) => setAdConfig({...adConfig, bottomBannerScript: e.target.value})}
                                placeholder="Paste your HTML or Image URL here..."
                                rows={4}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white font-mono text-xs focus:ring-2 focus:ring-purple-500 outline-none resize-y"
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-700/50">
                        <button
                            type="submit"
                            disabled={saveLoading}
                            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-purple-600/20 flex items-center justify-center space-x-2 transition-all active:scale-[0.98]"
                        >
                            {saveLoading ? <Loader2 className="w-5 h-5 animate-spin"/> : <Save className="w-5 h-5" />}
                            <span>Save Configuration</span>
                        </button>
                    </div>
                </form>
            </div>
        )}
      </div>
    </div>
  );
};

export default AdminScreen;