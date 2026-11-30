// Crea la base y carga datos iniciales: npm run db:init
import 'dotenv/config';
import fs from 'fs';
import mysql from 'mysql2/promise';
const db = process.env.DB_NAME || 'ebribari';
const c = await mysql.createConnection({
  host: process.env.DB_HOST, port: +process.env.DB_PORT || 3306,
  user: process.env.DB_USER, password: process.env.DB_PASSWORD, multipleStatements: true,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined
});
for (const f of ['schema.sql', 'seed.sql']) {
  await c.query(fs.readFileSync(new URL(f, import.meta.url), 'utf8').replace(/\bebribari\b/g, db));
  console.log('OK', f);
}
await c.end();
