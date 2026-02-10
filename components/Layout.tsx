import React, { useState, useRef } from 'react';
import { Home, Wallet, LogOut, ShieldCheck, ArrowUp } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'home' | 'wallet' | 'admin';
  onTabChange: (tab: 'home' | 'wallet' | 'admin') => void;
  onLogout: () => void;
  isAdmin: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, onLogout, isAdmin }) => {
  const mainRef = useRef<HTMLDivElement>(null);
  const [showHeader, setShowHeader] = useState(true);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const lastScrollY = useRef(0);

  const handleScroll = () => {
    if (!mainRef.current) return;
    const currentScrollY = mainRef.current.scrollTop;
    
    // Header Logic: Hide on scroll down, Show on scroll up
    // We add a small buffer (10px) to prevent jitter
    if (Math.abs(currentScrollY - lastScrollY.current) > 10) {
        if (currentScrollY > lastScrollY.current && currentScrollY > 60) {
            setShowHeader(false); // Scrolling down
        } else {
            setShowHeader(true); // Scrolling up
        }
    }
    
    // Back to Top Logic
    if (currentScrollY > 400) {
      setShowBackToTop(true);
    } else {
      setShowBackToTop(false);
    }

    lastScrollY.current = currentScrollY;
  };

  const scrollToTop = () => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex justify-center">
      {/* Mobile-first container constraint */}
      <div className="w-full max-w-md bg-slate-950 h-[100dvh] flex flex-col relative shadow-2xl shadow-black overflow-hidden">
        
        {/* Top Navigation - Dynamic Visibility */}
        <header 
            className={`px-6 py-4 flex items-center justify-between bg-slate-900/90 backdrop-blur absolute top-0 left-0 right-0 z-30 border-b border-slate-800 transition-transform duration-300 ease-in-out ${
                showHeader ? 'translate-y-0' : '-translate-y-full'
            }`}
        >
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/20">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            <span className="text-white font-bold text-lg tracking-tight">CoinClick</span>
          </div>
          <button 
            onClick={onLogout}
            className="p-2 text-slate-400 hover:text-white transition-colors hover:bg-slate-800 rounded-full"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </header>

        {/* Main Content Area - Scroll Container */}
        <main 
            ref={mainRef}
            onScroll={handleScroll}
            className="flex-1 p-6 pb-24 overflow-y-auto scroll-smooth pt-20" // Added pt-20 to compensate for absolute header
        >
          {children}
        </main>

        {/* Back to Top Button */}
        <button
            onClick={scrollToTop}
            className={`absolute bottom-24 right-6 p-3 bg-purple-600 text-white rounded-full shadow-xl shadow-purple-600/30 z-20 transition-all duration-300 transform ${
                showBackToTop ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-10 opacity-0 scale-75 pointer-events-none'
            }`}
        >
            <ArrowUp className="w-5 h-5" />
        </button>

        {/* Bottom Navigation */}
        <nav className="absolute bottom-0 w-full bg-slate-900 border-t border-slate-800 px-6 py-2 pb-6 z-40">
          <div className="flex justify-around items-center">
            <button
              onClick={() => onTabChange('home')}
              className={`flex flex-col items-center space-y-1 p-2 rounded-xl transition-all active:scale-95 ${
                activeTab === 'home' ? 'text-purple-400 bg-purple-500/10' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Home className={`w-6 h-6 ${activeTab === 'home' ? 'fill-current' : ''}`} />
              <span className="text-[10px] font-bold">Earn</span>
            </button>

            <button
              onClick={() => onTabChange('wallet')}
              className={`flex flex-col items-center space-y-1 p-2 rounded-xl transition-all active:scale-95 ${
                activeTab === 'wallet' ? 'text-purple-400 bg-purple-500/10' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Wallet className={`w-6 h-6 ${activeTab === 'wallet' ? 'fill-current' : ''}`} />
              <span className="text-[10px] font-bold">Wallet</span>
            </button>
            
            {isAdmin && (
              <button
                onClick={() => onTabChange('admin')}
                className={`flex flex-col items-center space-y-1 p-2 rounded-xl transition-all active:scale-95 ${
                  activeTab === 'admin' ? 'text-purple-400 bg-purple-500/10' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <ShieldCheck className={`w-6 h-6 ${activeTab === 'admin' ? 'fill-current' : ''}`} />
                <span className="text-[10px] font-bold">Admin</span>
              </button>
            )}
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Layout;