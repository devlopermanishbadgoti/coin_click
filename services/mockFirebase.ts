import { User, Withdrawal, AdConfig } from '../types';
import { initDB, runSQL } from './db';

// Initialize the SQL DB on load
initDB();

// Simulating network latency
const DELAY = 600;

const generateId = () => Math.random().toString(36).substring(2, 9);

// --- Auth Services (SQL Implemented) ---

export const login = async (email: string, pass: string): Promise<User> => {
  await new Promise(resolve => setTimeout(resolve, DELAY));
  
  // SQL Injection safe query
  const results = runSQL('SELECT * FROM users WHERE email = ? AND password = ?', [email, pass]);
  
  if (results.length > 0) {
    return results[0] as User;
  }
  throw new Error("Invalid email or password.");
};

export const signup = async (name: string, email: string, pass: string): Promise<User> => {
  await new Promise(resolve => setTimeout(resolve, DELAY));
  
  // Check if user exists
  const existing = runSQL('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) {
    throw new Error("User already exists.");
  }

  const newUser = {
    id: generateId(),
    name,
    email,
    password: pass, // In production, hash this!
    balance: 0,
    deviceId: navigator.userAgent.replace(/\D+/g, '').substring(0, 16) || 'unknown-device',
    created_at: new Date().toISOString()
  };

  runSQL('INSERT INTO users VALUES (?,?,?,?,?,?,?)', 
    [newUser.id, newUser.name, newUser.email, newUser.password, newUser.balance, newUser.deviceId, newUser.created_at]
  );
  
  // Return user object without password
  const { password, ...userReturn } = newUser;
  return userReturn as User;
};

// --- Real-time / Data Services ---

export const subscribeToUser = (userId: string, callback: (user: User | null) => void) => {
  const fetchUser = () => {
    const results = runSQL('SELECT * FROM users WHERE id = ?', [userId]);
    callback(results.length ? results[0] : null);
  };
  
  fetchUser();
  const interval = setInterval(fetchUser, 2000); // Poll DB every 2s
  return () => clearInterval(interval);
};

export const addPoints = async (userId: string, amount: number): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 300));

  // Transaction: Update Balance AND Log Earning
  runSQL('UPDATE users SET balance = balance + ? WHERE id = ?', [amount, userId]);
  
  runSQL('INSERT INTO earnings_log VALUES (?,?,?,?,?)', [
    generateId(),
    userId,
    amount,
    'watch_ad',
    new Date().toISOString()
  ]);
};

export const requestWithdrawal = async (userId: string, amount: number, method: 'UPI' | 'PayPal', details: string): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, DELAY));

  const userRes = runSQL('SELECT balance FROM users WHERE id = ?', [userId]);
  if (!userRes.length) throw new Error("User not found");
  
  const currentBalance = userRes[0].balance;

  if (currentBalance < amount) throw new Error("Insufficient balance");

  // Transaction: Deduct Balance AND Create Withdrawal Record
  runSQL('UPDATE users SET balance = balance - ? WHERE id = ?', [amount, userId]);
  
  runSQL('INSERT INTO withdrawals VALUES (?,?,?,?,?,?,?)', [
    generateId(),
    userId,
    amount,
    method,
    details,
    'pending',
    new Date().toISOString()
  ]);
};

export const getUserWithdrawals = async (userId: string): Promise<Withdrawal[]> => {
  await new Promise(resolve => setTimeout(resolve, DELAY));
  // SQL Join concept or simple select. Here simple select.
  // Mapping 'requested_at' back to 'date' to match Type interface
  const rows = runSQL('SELECT *, requested_at as date FROM withdrawals WHERE user_id = ? ORDER BY requested_at DESC', [userId]);
  return rows.map(r => ({
      ...r,
      userId: r.user_id // Map snake_case SQL to camelCase TS
  }));
};

// --- Admin Services ---

export const getAllUsers = async (): Promise<User[]> => {
  await new Promise(resolve => setTimeout(resolve, DELAY));
  return runSQL('SELECT * FROM users');
};

export const deleteUser = async (userId: string): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, DELAY));
  runSQL('DELETE FROM users WHERE id = ?', [userId]);
  runSQL('DELETE FROM withdrawals WHERE user_id = ?', [userId]);
  runSQL('DELETE FROM earnings_log WHERE user_id = ?', [userId]);
};

export const getAllWithdrawals = async (): Promise<Withdrawal[]> => {
  await new Promise(resolve => setTimeout(resolve, DELAY));
  const rows = runSQL('SELECT *, requested_at as date FROM withdrawals ORDER BY requested_at ASC');
  return rows.map(r => ({ ...r, userId: r.user_id }));
};

export const updateWithdrawalStatus = async (withdrawalId: string, status: 'approved' | 'rejected'): Promise<void> => {
   await new Promise(resolve => setTimeout(resolve, DELAY));
   
   const w = runSQL('SELECT * FROM withdrawals WHERE id = ?', [withdrawalId]);
   if (!w.length) throw new Error("Withdrawal not found");

   runSQL('UPDATE withdrawals SET status = ? WHERE id = ?', [status, withdrawalId]);

   // Refund logic if rejected
   if (status === 'rejected') {
     runSQL('UPDATE users SET balance = balance + ? WHERE id = ?', [w[0].amount, w[0].user_id]);
   }
};

export const getAdConfig = async (): Promise<AdConfig> => {
  await new Promise(resolve => setTimeout(resolve, DELAY));
  // Updated query to use setting_value
  const res = runSQL('SELECT setting_value FROM settings WHERE key = "ad_config"');
  if (res.length) {
      return JSON.parse(res[0].setting_value);
  }
  return { adsEnabled: false, topBannerScript: '', bottomBannerScript: '', earnLink: '' };
};

export const updateAdConfig = async (config: AdConfig): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, DELAY));
  // Upsert logic (alasql specific or delete/insert)
  runSQL('DELETE FROM settings WHERE key = "ad_config"');
  runSQL('INSERT INTO settings VALUES ("ad_config", ?)', [JSON.stringify(config)]);
};