const { Client } = require('pg');
require('dotenv').config();

async function addGpsColumns() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('Connected to PostgreSQL.');

    console.log('Adding latitude and longitude to blood_requests...');
    await client.query(`
      ALTER TABLE blood_requests 
      ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;
    `);
    
    console.log('✅ Columns added successfully to blood_requests.');
    
    // Also ensuring donors has them (just in case)
    await client.query(`
      ALTER TABLE donors 
      ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
      ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;
    `);
    console.log('✅ Columns verified in donors table.');

  } catch (err) {
    console.error('❌ Error executing SQL:', err.message);
  } finally {
    await client.end();
  }
}

addGpsColumns();
