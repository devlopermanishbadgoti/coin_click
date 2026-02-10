import React, { useState, useEffect, useRef } from 'react';
import { User, AdConfig } from '../types';
import { addPoints, getAdConfig } from '../services/mockFirebase';
import { PlayCircle, Clock, CheckCircle2, AlertCircle, EyeOff, Loader2, ExternalLink, MousePointerClick, RefreshCw, Shield, Zap, TrendingUp, Trophy } from 'lucide-react';
import OnClickAAd from './OnClickAAd';

interface HomeScreenProps {
  user: User;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ user }) => {
  const [cooldown, setCooldown] = useState(0);
  const [todayEarnings, setTodayEarnings] = useState(0);
  const [adConfig, setAdConfig] = useState<AdConfig | null>(null);
  
  // Refresh & VPN States
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [vpnStatus, setVpnStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');

  // Infinite Scroll State
  const [payouts, setPayouts] = useState([
    { id: 1, user: 'User99***', amount: '$10.00', method: 'PayPal', time: '2m ago' },
    { id: 2, user: 'AlexK***', amount: '$5.00', method: 'UPI', time: '5m ago' },
    { id: 3, user: 'Sarah***', amount: '$25.00', method: 'PayPal', time: '12m ago' },
    { id: 4, user: 'Mike***', amount: '$5.00', method: 'UPI', time: '15m ago' },
    { id: 5, user: 'Jess***', amount: '$10.00', method: 'PayPal', time: '22m ago' },
  ]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load Ad Config
    getAdConfig().then(setAdConfig);
  }, []);

  // Timer logic for cooldown
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [cooldown]);

  // Infinite Scroll Observer
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
        const target = entries[0];
        if (target.isIntersecting && !isLoadingMore) {
            setIsLoadingMore(true);
            // Simulate API load
            setTimeout(() => {
                const newPayouts = Array.from({ length: 5 }).map((_, i) => ({
                    id: Date.now() + i,
                    user: `User${Math.floor(Math.random() * 9000) + 1000}***`,
                    amount: `$${(Math.random() * 20 + 5).toFixed(2)}`,
                    method: Math.random() > 0.5 ? 'PayPal' : 'UPI',
                    time: `${Math.floor(Math.random() * 50) + 25}m ago`
                }));
                setPayouts(prev => [...prev, ...newPayouts]);
                setIsLoadingMore(false);
            }, 1500);
        }
    }, {
        root: null, // viewport
        rootMargin: '100px', // trigger before reaching absolute bottom
        threshold: 0.1
    });

    if (loadMoreRef.current) {
        observer.observe(loadMoreRef.current);
    }

    return () => {
        if (loadMoreRef.current) observer.unobserve(loadMoreRef.current);
    };
  }, [isLoadingMore]);

  const handleClickLink = () => {
    if (cooldown > 0) return;
    if (!adConfig) return; // Loading
    if (!adConfig.adsEnabled) {
        alert("Tasks are currently disabled by the administrator.");
        return;
    }
    
    // Open the Earn Link in a new tab
    if (adConfig.earnLink) {
        window.open(adConfig.earnLink, '_blank');
        
        // Reward the user immediately after click
        handleReward();
    } else {
        alert("Link not configured.");
    }
  };

  const handleReward = async () => {
    try {
      await addPoints(user.id, 100);
      setTodayEarnings(prev => prev + 100);
      setCooldown(10); // 10 seconds cooldown
    } catch (error) {
      console.error("Failed to reward points", error);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    // Simulate reloading ads
    setTimeout(() => {
        setRefreshKey(prev => prev + 1);
        setIsRefreshing(false);
    }, 1200);
  };

  const toggleVPN = () => {
    if (vpnStatus === 'connected') {
        setVpnStatus('disconnected');
    } else {
        setVpnStatus('connecting');
        setTimeout(() => {
            setVpnStatus('connected');
        }, 2000); // Simulate connection delay
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4 pb-4">
      
      {/* Header Actions & Live Ticker */}
      <div className="space-y-2">
        <div className="flex justify-end px-1">
           <button 
             onClick={handleRefresh}
             disabled={isRefreshing}
             className="flex items-center space-x-1.5 text-xs font-bold text-slate-400 hover:text-white bg-slate-800/80 px-4 py-2 rounded-full border border-slate-700/50 transition-all active:scale-95 shadow-sm"
           >
             <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
             <span>Refresh Ads</span>
           </button>
        </div>

        {/* Live Scroll UI System (Marquee) */}
        <div className="w-full bg-slate-900/50 border border-slate-800 rounded-lg h-8 flex items-center overflow-hidden relative">
           <div className="absolute whitespace-nowrap animate-marquee flex items-center space-x-8 text-[10px] sm:text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3 text-green-500" /> User_9283 earned 500 coins</span>
              <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-yellow-500" /> Alex_K withdrew $10 PayPal</span>
              <span className="flex items-center gap-1"><Shield className="w-3 h-3 text-blue-500" /> Sarah22 verified account</span>
              <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3 text-green-500" /> Mike_T withdrew $5 UPI</span>
              <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-yellow-500" /> User_111 earned 100 coins</span>
              <span className="flex items-center gap-1"><Shield className="w-3 h-3 text-blue-500" /> ProGamer withdrew $20 PayPal</span>
              {/* Duplicate for visual continuity */}
              <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3 text-green-500" /> User_9283 earned 500 coins</span>
              <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-yellow-500" /> Alex_K withdrew $10 PayPal</span>
           </div>
        </div>
      </div>

      {/* Top Banner Ad Area */}
      {adConfig?.adsEnabled && (
        <div key={`top-${refreshKey}`} className="w-full h-[100px] sm:h-[120px] bg-slate-900 border border-slate-800 rounded-lg flex flex-col items-center justify-center relative overflow-hidden shrink-0 transition-opacity duration-300">
            <p className="text-slate-700 text-[9px] font-bold tracking-widest uppercase z-10 mb-1 absolute top-1 left-2">Sponsored</p>
            {isRefreshing ? (
                <div className="flex flex-col items-center justify-center">
                    <Loader2 className="w-6 h-6 text-slate-600 animate-spin mb-2" />
                    <span className="text-[10px] text-slate-600">Loading Ad...</span>
                </div>
            ) : (
                <div className="w-full h-full flex items-center justify-center animate-in fade-in zoom-in duration-500">
                    <OnClickAAd scriptCode={adConfig.topBannerScript} />
                </div>
            )}
        </div>
      )}

      {/* Hero Section */}
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl relative overflow-hidden shrink-0">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <PlayCircle className="w-48 h-48 text-purple-500" />
        </div>
        
        <h2 className="text-xl text-slate-400 font-medium">Hello, {user.name}</h2>
        <div className="mt-2 flex items-baseline space-x-2">
          <h1 className="text-4xl font-bold text-white">{user.balance.toLocaleString()}</h1>
          <span className="text-purple-400 font-bold">Coins</span>
        </div>
        <p className="text-sm text-slate-500 mt-2">
          Current Balance • Value: ${((user.balance / 1000) * 0.1).toFixed(2)}
        </p>
      </div>

      {/* Earning Card (Click Link) */}
      <div className="bg-slate-800 rounded-2xl p-1 border border-slate-700 shadow-lg shrink-0">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-xl flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mb-2">
             {!adConfig ? <Loader2 className="w-8 h-8 text-slate-500 animate-spin" /> : 
              adConfig.adsEnabled ? <MousePointerClick className="w-8 h-8 text-blue-500" /> : <EyeOff className="w-8 h-8 text-slate-500" />}
          </div>
          
          <div>
            <h3 className="text-xl font-bold text-white">
                {!adConfig ? 'Loading System...' : (adConfig.adsEnabled ? 'Visit Link & Earn' : 'Tasks Paused')}
            </h3>
            <p className="text-slate-400 text-sm mt-1 max-w-[250px]">
              {!adConfig ? "Connecting..." : 
                (adConfig.adsEnabled 
                 ? <span>Click the link below to visit our sponsor and earn <span className="text-yellow-400 font-bold">100 coins</span> instantly.</span>
                 : "Campaigns are currently paused. Check back later.")}
            </p>
          </div>

          <button
            onClick={handleClickLink}
            disabled={cooldown > 0 || !adConfig?.adsEnabled || !adConfig}
            className={`
              w-full max-w-xs py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform active:scale-95
              flex items-center justify-center space-x-2
              ${(cooldown > 0 || !adConfig?.adsEnabled || !adConfig)
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed shadow-none' 
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-500/25'}
            `}
          >
            {cooldown > 0 ? (
              <>
                <Clock className="w-5 h-5 animate-pulse" />
                <span>Wait {cooldown}s</span>
              </>
            ) : !adConfig ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading...</span>
              </>
            ) : (
              <>
                <ExternalLink className="w-5 h-5" />
                <span>{adConfig.adsEnabled ? 'Open Link' : 'Unavailable'}</span>
              </>
            )}
          </button>
          
          {cooldown > 0 && (
             <p className="text-xs text-slate-500 flex items-center space-x-1">
               <AlertCircle className="w-3 h-3" />
               <span>Cooldown active</span>
             </p>
          )}
        </div>
      </div>

      {/* Stats / Info */}
      <div className="grid grid-cols-2 gap-4 shrink-0">
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
          <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Today's Earned</h4>
          <p className="text-xl font-bold text-white">+{todayEarnings}</p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
          <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Status</h4>
          <div className="flex items-center space-x-1 text-green-400">
            <CheckCircle2 className="w-4 h-4" />
            <span className="font-bold">Active</span>
          </div>
        </div>
      </div>

      {/* Bottom Banner Ad Area */}
      {adConfig?.adsEnabled && (
        <div key={`bottom-${refreshKey}`} className="w-full h-[100px] sm:h-[120px] bg-slate-900 border border-slate-800 rounded-lg flex flex-col items-center justify-center relative overflow-hidden shrink-0 transition-opacity duration-300">
            <p className="text-slate-700 text-[9px] font-bold tracking-widest uppercase z-10 mb-1 absolute top-1 left-2">Sponsored</p>
            {isRefreshing ? (
                <div className="flex flex-col items-center justify-center">
                   <Loader2 className="w-6 h-6 text-slate-600 animate-spin mb-2" />
                   <span className="text-[10px] text-slate-600">Loading Ad...</span>
                </div>
            ) : (
                <div className="w-full h-full flex items-center justify-center animate-in fade-in zoom-in duration-500">
                    <OnClickAAd scriptCode={adConfig.bottomBannerScript} />
                </div>
            )}
        </div>
      )}

      {/* VPN Section */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 shrink-0 relative overflow-hidden">
          {/* Subtle Background Effect */}
          <div className={`absolute top-0 right-0 w-32 h-32 bg-purple-600/10 rounded-full blur-2xl -mr-16 -mt-16 transition-opacity duration-500 ${vpnStatus === 'connected' ? 'opacity-100' : 'opacity-0'}`} />
          
          <div className="flex items-center justify-between relative z-10">
             <div className="flex items-center space-x-3">
                 <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${vpnStatus === 'connected' ? 'bg-green-500 text-white shadow-lg shadow-green-500/20' : 'bg-slate-800 border border-slate-700 text-slate-500'}`}>
                    <Shield className="w-5 h-5" />
                 </div>
                 <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        VPN Connection
                        {vpnStatus === 'connected' && (
                            <span className="flex items-center space-x-1 bg-green-500/20 text-green-400 text-[9px] px-1.5 py-0.5 rounded border border-green-500/20">
                                <Zap className="w-2 h-2 fill-current" />
                                <span>SECURE</span>
                            </span>
                        )}
                    </h3>
                    <p className="text-xs text-slate-400">
                        {vpnStatus === 'connected' ? 'Connected to High-Yield Server (US)' : 'Connect to access higher payouts'}
                    </p>
                 </div>
             </div>
             
             {/* Custom Toggle Switch */}
             <button 
                onClick={toggleVPN}
                disabled={vpnStatus === 'connecting'}
                className={`
                    w-12 h-6 rounded-full relative transition-all duration-300 focus:outline-none
                    ${vpnStatus === 'connected' ? 'bg-green-500' : 'bg-slate-700'}
                    ${vpnStatus === 'connecting' ? 'cursor-wait opacity-80' : ''}
                `}
             >
                <div className={`
                    w-4 h-4 bg-white rounded-full shadow-md absolute top-1 transition-all duration-300 flex items-center justify-center
                    ${vpnStatus === 'connected' ? 'left-[calc(100%-1.25rem)]' : 'left-1'}
                `}>
                    {vpnStatus === 'connecting' && <Loader2 className="w-2.5 h-2.5 text-slate-600 animate-spin" />}
                </div>
             </button>
          </div>
          
          {/* Connection Status Text */}
          {vpnStatus === 'connecting' && (
             <div className="mt-3 text-[10px] text-slate-500 text-center animate-pulse">
                Establishing secure tunnel...
             </div>
          )}
      </div>

      {/* Recent Payouts List (Scroll System) */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 p-4 shrink-0 mb-4">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              Recent Payouts
          </h3>
          <div className="space-y-3">
             {payouts.map((payout) => (
                 <div key={payout.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50 border border-slate-700/50 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300">
                            {payout.user.substring(0,2)}
                        </div>
                        <div>
                            <p className="text-xs font-bold text-white">{payout.user}</p>
                            <p className="text-[10px] text-slate-500">{payout.time}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-xs font-bold text-green-400">{payout.amount}</p>
                        <p className="text-[10px] text-slate-500">{payout.method}</p>
                    </div>
                 </div>
             ))}
             
             {/* Loading Sentinel / Trigger */}
             <div ref={loadMoreRef} className="py-4 text-center">
                 {isLoadingMore ? (
                     <div className="flex items-center justify-center gap-2 text-slate-500 text-xs">
                         <Loader2 className="w-3 h-3 animate-spin" />
                         <span>Loading more history...</span>
                     </div>
                 ) : (
                     <span className="text-[10px] text-slate-600">Scroll for more</span>
                 )}
             </div>
          </div>
      </div>
    </div>
  );
};

export default HomeScreen;