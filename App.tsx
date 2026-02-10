import React, { useState, useEffect } from 'react';
import { User } from './types';
import { subscribeToUser } from './services/mockFirebase';
import AuthScreen from './components/AuthScreen';
import HomeScreen from './components/HomeScreen';
import WalletScreen from './components/WalletScreen';
import AdminScreen from './components/AdminScreen';
import Layout from './components/Layout';
import { Loader2 } from 'lucide-react';

const ADMIN_EMAIL = 'admin@coinclick.com';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'wallet' | 'admin'>('home');
  const [initializing, setInitializing] = useState(true);

  // Check for persisted session on mount
  useEffect(() => {
    const savedUserId = localStorage.getItem('cc_active_uid');
    if (savedUserId) {
      // Subscribe to real-time updates for balance
      const unsubscribe = subscribeToUser(savedUserId, (userData) => {
        if (userData) {
          setUser(userData);
        } else {
          // User might have been deleted manually
          localStorage.removeItem('cc_active_uid');
          setUser(null);
        }
        setInitializing(false);
      });
      return () => unsubscribe();
    } else {
      setInitializing(false);
    }
  }, []);

  const handleAuthSuccess = (userData: User) => {
    localStorage.setItem('cc_active_uid', userData.id);
    // Setting user initially, effect will pick up the subscription
    setUser(userData);
    
    // Subscribe immediately for the session
    const unsubscribe = subscribeToUser(userData.id, (updatedUser) => {
      if (updatedUser) setUser(updatedUser);
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('cc_active_uid');
    setUser(null);
    setActiveTab('home');
  };

  if (initializing) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-purple-500">
        <Loader2 className="w-12 h-12 animate-spin mb-4" />
        <p className="text-slate-400 font-medium">Loading CoinClick...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  const isAdmin = user.email === ADMIN_EMAIL;

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab} onLogout={handleLogout} isAdmin={isAdmin}>
      {activeTab === 'home' && <HomeScreen user={user} />}
      {activeTab === 'wallet' && <WalletScreen user={user} />}
      {activeTab === 'admin' && isAdmin && <AdminScreen />}
    </Layout>
  );
};

export default App;