import React, { useState } from 'react';
import { User, Withdrawal } from '../types';
import { requestWithdrawal, getUserWithdrawals } from '../services/mockFirebase';
import { Wallet, ArrowRight, History, AlertTriangle, ArrowLeft, Loader2 } from 'lucide-react';

interface WalletScreenProps {
  user: User;
}

const MIN_WITHDRAWAL = 5000;

const WalletScreen: React.FC<WalletScreenProps> = ({ user }) => {
  const [view, setView] = useState<'main' | 'history'>('main');
  const [history, setHistory] = useState<Withdrawal[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [amount, setAmount] = useState<string>('');
  const [method, setMethod] = useState<'UPI' | 'PayPal'>('UPI');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const numAmount = parseInt(amount);

    if (user.balance < MIN_WITHDRAWAL) {
      setMessage({ type: 'error', text: `Minimum withdrawal is ${MIN_WITHDRAWAL} coins.` });
      return;
    }
    
    if (isNaN(numAmount) || numAmount < MIN_WITHDRAWAL) {
      setMessage({ type: 'error', text: `Please enter a valid amount (Min: ${MIN_WITHDRAWAL})` });
      return;
    }

    if (numAmount > user.balance) {
      setMessage({ type: 'error', text: "Insufficient balance." });
      return;
    }

    setLoading(true);
    try {
      await requestWithdrawal(user.id, numAmount, method, details);
      setMessage({ type: 'success', text: "Withdrawal request submitted successfully!" });
      setAmount('');
      setDetails('');
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || "Withdrawal failed." });
    } finally {
      setLoading(false);
    }
  };

  const handleShowHistory = async () => {
    setView('history');
    setLoadingHistory(true);
    try {
      const data = await getUserWithdrawals(user.id);
      setHistory(data);
    } catch (error) {
      console.error("Failed to load history", error);
    } finally {
      setLoadingHistory(false);
    }
  };

  if (view === 'history') {
    return (
      <div className="space-y-6 animate-in slide-in-from-right duration-300">
        <div className="flex items-center space-x-4 mb-2">
          <button 
            onClick={() => setView('main')}
            className="p-2 -ml-2 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-bold text-white">Transaction History</h2>
        </div>

        {loadingHistory ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-purple-500 animate-spin mb-3" />
            <p className="text-slate-400 text-sm">Loading transactions...</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <History className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No transactions yet.</p>
              </div>
            )}
            
            {history.map((w) => (
              <div key={w.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col relative overflow-hidden">
                {/* Status Indicator Strip */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                  w.status === 'pending' ? 'bg-yellow-500' :
                  w.status === 'approved' ? 'bg-green-500' : 'bg-red-500'
                }`} />
                
                <div className="pl-3 flex justify-between items-center">
                  <div>
                     <p className="text-white font-bold text-lg">{w.amount.toLocaleString()} <span className="text-purple-400 text-sm">Coins</span></p>
                     <p className="text-xs text-slate-500 mt-0.5">{new Date(w.date).toLocaleDateString()}</p>
                     <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">{w.method}</p>
                  </div>
                  <div className="flex flex-col items-end">
                     <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wider mb-1 ${
                        w.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                        w.status === 'approved' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                     }`}>
                       {w.status}
                     </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in slide-in-from-left duration-300">
      {/* Balance Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 rounded-2xl border border-slate-700 shadow-xl flex items-center justify-between">
        <div>
          <p className="text-slate-400 text-sm font-medium mb-1">Current Balance</p>
          <h2 className="text-3xl font-bold text-white">{user.balance.toLocaleString()}</h2>
        </div>
        <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center">
          <Wallet className="w-6 h-6 text-purple-400" />
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
        <div className="flex justify-between text-xs font-medium text-slate-400 mb-2">
          <span>Progress to Withdraw</span>
          <span>{Math.min((user.balance / MIN_WITHDRAWAL) * 100, 100).toFixed(0)}%</span>
        </div>
        <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-purple-500 transition-all duration-500 ease-out"
            style={{ width: `${Math.min((user.balance / MIN_WITHDRAWAL) * 100, 100)}%` }}
          />
        </div>
        <p className="text-xs text-slate-500 mt-2 text-center">
          Reach 5,000 coins to unlock withdrawals
        </p>
      </div>

      {/* Withdraw Form */}
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-lg">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center">
          <ArrowRight className="w-5 h-5 mr-2 text-purple-500" />
          Request Payout
        </h3>

        {message && (
          <div className={`mb-6 p-4 rounded-lg flex items-start space-x-2 ${message.type === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">{message.text}</span>
          </div>
        )}

        <form onSubmit={handleRedeem} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setMethod('UPI')}
              className={`p-3 rounded-lg border text-sm font-bold transition-all ${
                method === 'UPI' 
                  ? 'bg-purple-600 border-purple-600 text-white' 
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
              }`}
            >
              UPI
            </button>
            <button
              type="button"
              onClick={() => setMethod('PayPal')}
              className={`p-3 rounded-lg border text-sm font-bold transition-all ${
                method === 'PayPal' 
                  ? 'bg-purple-600 border-purple-600 text-white' 
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
              }`}
            >
              PayPal
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Coins to Withdraw</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
              placeholder={`Min ${MIN_WITHDRAWAL}`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">
              {method === 'UPI' ? 'UPI ID (e.g., user@bank)' : 'PayPal Email'}
            </label>
            <input
              type="text"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
              placeholder="Enter details..."
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || user.balance < MIN_WITHDRAWAL}
            className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg shadow-purple-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-4"
          >
            {loading ? 'Processing...' : 'Redeem Now'}
          </button>
        </form>
      </div>
      
      {/* History Link */}
      <button 
        onClick={handleShowHistory}
        className="w-full py-3 text-slate-400 text-sm font-medium flex items-center justify-center space-x-2 hover:text-white transition-colors"
      >
        <History className="w-4 h-4" />
        <span>View Transaction History</span>
      </button>
    </div>
  );
};

export default WalletScreen;