import alasql from 'alasql';

// Initialize Database Schema
export const initDB = () => {
  try {
    // 1. Create LocalStorage Database if not exists
    alasql('CREATE LOCALSTORAGE DATABASE IF NOT EXISTS coinclick_db');
    alasql('ATTACH LOCALSTORAGE DATABASE coinclick_db');
    alasql('USE coinclick_db');

    // 2. Define USERS Table
    alasql(`
      CREATE TABLE IF NOT EXISTS users (
        id STRING PRIMARY KEY,
        name STRING,
        email STRING,
        password STRING,
        balance NUMBER,
        deviceId STRING,
        created_at DATETIME
      )
    `);

    // 3. Define WITHDRAWALS Table
    alasql(`
      CREATE TABLE IF NOT EXISTS withdrawals (
        id STRING PRIMARY KEY,
        user_id STRING,
        amount NUMBER,
        method STRING,
        details STRING,
        status STRING,
        requested_at DATETIME
      )
    `);

    // 4. Define EARNINGS_LOG Table (For detailed tracking)
    alasql(`
      CREATE TABLE IF NOT EXISTS earnings_log (
        id STRING PRIMARY KEY,
        user_id STRING,
        amount NUMBER,
        source STRING,
        timestamp DATETIME
      )
    `);
    
    // 5. Define SETTINGS Table
    // Changed column 'value' to 'setting_value' to avoid reserved keyword conflict
    alasql(`
      CREATE TABLE IF NOT EXISTS settings (
        key STRING PRIMARY KEY,
        setting_value STRING
      )
    `);

    // Initialize Default Settings if empty
    const settingsCount = alasql('SELECT VALUE count(*) as cnt FROM settings');
    if (settingsCount === 0) {
      const defaultAdConfig = {
          adsEnabled: true,
          topBannerScript: '<div style="background:#0f172a; width:100%; height:100%; color:#94a3b8; display:flex; flex-direction:column; align-items:center; justify-content:center; border-bottom: 1px solid #1e293b; font-family:sans-serif; font-size:10px;"><span>TOP BANNER PLACEHOLDER</span><span style="font-size:8px; opacity:0.5;">(Edit in Admin)</span></div>',
          bottomBannerScript: '<div style="background:#0f172a; width:100%; height:100%; color:#94a3b8; display:flex; flex-direction:column; align-items:center; justify-content:center; border-top: 1px solid #1e293b; font-family:sans-serif; font-size:10px;"><span>BOTTOM BANNER PLACEHOLDER</span></div>',
          earnLink: 'https://google.com', 
      };
      alasql('INSERT INTO settings VALUES ("ad_config", ?)', [JSON.stringify(defaultAdConfig)]);
    }

    console.log("SQL Database Initialized & Connected");
  } catch (error) {
    console.error("Failed to initialize database:", error);
  }
};

// Helper to run SQL
export const runSQL = (query: string, params: any[] = []) => {
  try {
    return alasql(query, params);
  } catch (e) {
    console.error("SQL Error:", e);
    throw e;
  }
};