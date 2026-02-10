export interface User {
  id: string;
  name: string;
  email: string;
  balance: number;
  deviceId: string;
}

export interface Withdrawal {
  id: string;
  userId: string;
  amount: number;
  method: 'UPI' | 'PayPal';
  details: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}

export interface AdConfig {
  adsEnabled: boolean;
  topBannerScript: string;
  bottomBannerScript: string;
  earnLink: string; // The URL user clicks to earn
}