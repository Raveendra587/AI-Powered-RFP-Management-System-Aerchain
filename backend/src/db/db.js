const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: 5432, 
});

pool.on('connect', () => {
  console.log('PostgreSQL connected successfully.');
});

pool.on('error', (err) => {
  console.error('PostgreSQL error:', err.message, err.stack);
});

exports.query = (text, params) => pool.query(text, params);

exports.seedVendors = async () => {
    try {
        await exports.query(`
            INSERT INTO vendors (name, contact_email, contact_name) VALUES
            ('Tech Supplies Inc', 'tech@example.com', 'Alice'),
            ('Global Gear Corp', 'global@example.com', 'Bob'),
            ('Local IT Solutions', 'local@example.com', 'Charlie')
            ON CONFLICT (contact_email) DO NOTHING;
        `);
        console.log("Vendors seeded successfully.");
    } catch(err) {
        console.error("Error seeding vendors:", err.message);
    }
};