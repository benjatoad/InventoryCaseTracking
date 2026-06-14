const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  console.log('Initializing database...');

  // Global_Preferences
  db.run(`
    CREATE TABLE IF NOT EXISTS Global_Preferences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      doctor_name TEXT NOT NULL,
      standing_orders TEXT,
      preferences TEXT
    )
  `);

  // Procedures
  db.run(`
    CREATE TABLE IF NOT EXISTS Procedures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      required_trays TEXT, -- JSON array
      pre_sterile_items TEXT,
      technical_notes TEXT
    )
  `);

  // Facilities
  db.run(`
    CREATE TABLE IF NOT EXISTS Facilities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      location TEXT,
      spd_dropoff_instructions TEXT,
      general_notes TEXT
    )
  `);

  // Facility_Overrides
  db.run(`
    CREATE TABLE IF NOT EXISTS Facility_Overrides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      procedure_id INTEGER,
      facility_id INTEGER,
      override_data TEXT, -- JSON mapping swaps
      FOREIGN KEY(procedure_id) REFERENCES Procedures(id),
      FOREIGN KEY(facility_id) REFERENCES Facilities(id)
    )
  `);

  // Active_Cases
  db.run(`
    CREATE TABLE IF NOT EXISTS Active_Cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      time TEXT,
      facility_id INTEGER,
      procedure_id INTEGER,
      status TEXT CHECK( status IN ('Pending', 'Dropped Off', 'Retrieved') ) DEFAULT 'Pending',
      mileage REAL,
      case_notes TEXT,
      FOREIGN KEY(facility_id) REFERENCES Facilities(id),
      FOREIGN KEY(procedure_id) REFERENCES Procedures(id)
    )
  `, () => {
    console.log('Database schema created.');
    db.close();
  });
});
