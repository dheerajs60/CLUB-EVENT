import Database from 'better-sqlite3';

const sqliteDb = new Database('game.db', { verbose: console.log });
sqliteDb.pragma('journal_mode = WAL');
sqliteDb.pragma('foreign_keys = ON');

// Mock PG interface for SQLite
const db = {
  query: async (sqlText: string, params: any[] = []) => {
    // Convert PostgreSQL $1, $2 to SQLite ?
    const sqliteSql = sqlText.replace(/\$\d+/g, '?');
    
    // Determine if it's a SELECT or an INSERT/UPDATE
    if (sqliteSql.trim().toUpperCase().startsWith('SELECT')) {
      const rows = sqliteDb.prepare(sqliteSql).all(...params);
      return { rows };
    } else {
      const result = sqliteDb.prepare(sqliteSql).run(...params);
      return { rowCount: result.changes };
    }
  }
};

export const initDb = async () => {
  sqliteDb.exec(`
  CREATE TABLE IF NOT EXISTS games (
    id TEXT PRIMARY KEY,
    status TEXT NOT NULL,
    teamCount INTEGER NOT NULL,
    duration INTEGER NOT NULL,
    phase TEXT NOT NULL,
    startTime INTEGER,
    timerSeconds INTEGER,
    threatMeter INTEGER DEFAULT 75,
    globalFund INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS countries (
    id TEXT PRIMARY KEY,
    gameId TEXT NOT NULL,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    population INTEGER NOT NULL,
    gdp INTEGER NOT NULL,
    treasury INTEGER NOT NULL,
    happiness INTEGER NOT NULL DEFAULT 50,
    zoneId TEXT,
    FOREIGN KEY (gameId) REFERENCES games(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS states (
    id TEXT PRIMARY KEY,
    gameId TEXT NOT NULL,
    countryId TEXT NOT NULL,
    name TEXT NOT NULL,
    population INTEGER NOT NULL,
    producerPopulation INTEGER NOT NULL,
    consumerPopulation INTEGER NOT NULL,
    budget INTEGER DEFAULT 0,
    FOREIGN KEY (gameId) REFERENCES games(id) ON DELETE CASCADE,
    FOREIGN KEY (countryId) REFERENCES countries(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS players (
    id TEXT PRIMARY KEY,
    gameId TEXT NOT NULL,
    countryId TEXT,
    stateId TEXT,
    role TEXT NOT NULL,
    name TEXT,
    token TEXT NOT NULL UNIQUE,
    password TEXT,
    FOREIGN KEY (gameId) REFERENCES games(id) ON DELETE CASCADE,
    FOREIGN KEY (countryId) REFERENCES countries(id) ON DELETE CASCADE,
    FOREIGN KEY (stateId) REFERENCES states(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS resource_definitions (
    id TEXT NOT NULL,
    gameId TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    unit TEXT NOT NULL,
    basePrice REAL NOT NULL,
    volatility REAL NOT NULL,
    perishability REAL NOT NULL,
    productionRequirements TEXT NOT NULL,
    strategicImportance REAL,
    PRIMARY KEY (gameId, id),
    FOREIGN KEY (gameId) REFERENCES games(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS global_resources (
    gameId TEXT NOT NULL,
    resourceType TEXT NOT NULL,
    basePrice INTEGER NOT NULL,
    currentPrice REAL NOT NULL,
    totalSupply INTEGER DEFAULT 0,
    totalDemand INTEGER DEFAULT 0,
    PRIMARY KEY (gameId, resourceType),
    FOREIGN KEY (gameId) REFERENCES games(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS country_resources (
    countryId TEXT NOT NULL,
    resourceType TEXT NOT NULL,
    stockpile INTEGER DEFAULT 0,
    productionCapacity INTEGER DEFAULT 10,
    PRIMARY KEY (countryId, resourceType),
    FOREIGN KEY (countryId) REFERENCES countries(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    gameId TEXT NOT NULL,
    countryId TEXT NOT NULL,
    stateId TEXT,
    name TEXT NOT NULL,
    cost INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'ACTIVE',
    FOREIGN KEY (gameId) REFERENCES games(id) ON DELETE CASCADE,
    FOREIGN KEY (countryId) REFERENCES countries(id) ON DELETE CASCADE,
    FOREIGN KEY (stateId) REFERENCES states(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS amenities (
    stateId TEXT PRIMARY KEY,
    education INTEGER DEFAULT 50,
    healthcare INTEGER DEFAULT 50,
    safety INTEGER DEFAULT 50,
    FOREIGN KEY (stateId) REFERENCES states(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS trades (
    id TEXT PRIMARY KEY,
    gameId TEXT NOT NULL,
    fromCountryId TEXT NOT NULL,
    toCountryId TEXT NOT NULL,
    offeredResource TEXT,
    offeredAmount INTEGER,
    requestedResource TEXT,
    requestedAmount INTEGER,
    status TEXT NOT NULL DEFAULT 'PENDING',
    FOREIGN KEY (gameId) REFERENCES games(id) ON DELETE CASCADE,
    FOREIGN KEY (fromCountryId) REFERENCES countries(id) ON DELETE CASCADE,
    FOREIGN KEY (toCountryId) REFERENCES countries(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS crises (
    id TEXT PRIMARY KEY,
    gameId TEXT NOT NULL,
    countryId TEXT,
    crisisTemplateId TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'ACTIVE',
    FOREIGN KEY (gameId) REFERENCES games(id) ON DELETE CASCADE,
    FOREIGN KEY (countryId) REFERENCES countries(id) ON DELETE CASCADE
  );
  `);
};

export default sqliteDb;
