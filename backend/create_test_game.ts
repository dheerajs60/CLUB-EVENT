import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { initDb } from './database/db.js';

const db = new Database('game.db', { verbose: console.log });
db.pragma('foreign_keys = ON');

const gameId = 'GAME_TEST';
const countryUsaId = 'USA';
const countryChinaId = 'CHN';

const run = async () => {
  await initDb();
  console.log('Inserting test game...');
  
  // Create game
  db.prepare(`
    INSERT OR IGNORE INTO games (id, status, teamCount, duration, phase, startTime, timerSeconds)
    VALUES (?, 'ACTIVE', 2, 120, 'SETUP', ?, 1200)
  `).run(gameId, Date.now());

  // Create countries
  console.log('Inserting test countries...');
  db.prepare(`
    INSERT OR IGNORE INTO countries (id, gameId, name, code, population, gdp, treasury, happiness, zoneId)
    VALUES (?, ?, 'United States', 'USA', 330000000, 25000, 5000, 75, 'NORTH_AMERICA')
  `).run(countryUsaId, gameId);
  
  db.prepare(`
    INSERT OR IGNORE INTO countries (id, gameId, name, code, population, gdp, treasury, happiness, zoneId)
    VALUES (?, ?, 'China', 'CHN', 1400000000, 18000, 6000, 70, 'ASIA')
  `).run(countryChinaId, gameId);

  // Hash password
  const password = await bcrypt.hash('password123', 10);

  console.log('Inserting test players...');
  // Players for USA
  const players = [
    { id: 'USA_PM', role: 'PRIME_MINISTER', name: 'USA_Prime', countryId: countryUsaId },
    { id: 'USA_FIN', role: 'FINANCE_MINISTER', name: 'USA_Finance', countryId: countryUsaId },
    { id: 'USA_IND', role: 'MINISTER_INDUSTRY', name: 'USA_Industry', countryId: countryUsaId },
    { id: 'USA_TECH', role: 'MINISTER_TECH', name: 'USA_Tech', countryId: countryUsaId },
    
    // Players for China
    { id: 'CHN_PM', role: 'PRIME_MINISTER', name: 'CHN_Prime', countryId: countryChinaId },
    { id: 'CHN_FIN', role: 'FINANCE_MINISTER', name: 'CHN_Finance', countryId: countryChinaId },
    { id: 'CHN_IND', role: 'MINISTER_INDUSTRY', name: 'CHN_Industry', countryId: countryChinaId },
    { id: 'CHN_TECH', role: 'MINISTER_TECH', name: 'CHN_Tech', countryId: countryChinaId },
  ];

  const insertPlayer = db.prepare(`
    INSERT OR IGNORE INTO players (id, gameId, countryId, role, name, token, password)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of players) {
    const token = crypto.randomBytes(16).toString('hex');
    insertPlayer.run(p.id, gameId, p.countryId, p.role, p.name, token, password);
  }

  console.log('Done! All users have password: password123');
};

run().catch(console.error);
