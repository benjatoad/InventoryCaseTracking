const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(bodyParser.json());

const dbPath = path.resolve(__dirname, 'db', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Global Preferences
app.get('/api/preferences', (req, res) => {
  db.get('SELECT * FROM Global_Preferences LIMIT 1', (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(row || {});
  });
});

app.post('/api/preferences', (req, res) => {
  const { doctor_name, standing_orders, preferences } = req.body;
  // Upsert pattern (assuming ID 1)
  db.run(`
    INSERT OR REPLACE INTO Global_Preferences (id, doctor_name, standing_orders, preferences)
    VALUES (1, ?, ?, ?)
  `, [doctor_name, standing_orders, preferences], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: 1, doctor_name, standing_orders, preferences });
  });
});

// Procedures
app.get('/api/procedures', (req, res) => {
  db.all('SELECT * FROM Procedures', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/procedures/:id', (req, res) => {
  db.get('SELECT * FROM Procedures WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(row);
  });
});

app.post('/api/procedures', (req, res) => {
  const { name, required_trays, pre_sterile_items, technical_notes } = req.body;
  db.run(`
    INSERT INTO Procedures (name, required_trays, pre_sterile_items, technical_notes)
    VALUES (?, ?, ?, ?)
  `, [name, JSON.stringify(required_trays), pre_sterile_items, technical_notes], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

app.put('/api/procedures/:id', (req, res) => {
  const { name, required_trays, pre_sterile_items, technical_notes } = req.body;
  db.run(`
    UPDATE Procedures SET name = ?, required_trays = ?, pre_sterile_items = ?, technical_notes = ?
    WHERE id = ?
  `, [name, JSON.stringify(required_trays), pre_sterile_items, technical_notes, req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ updated: this.changes });
  });
});

app.delete('/api/procedures/:id', (req, res) => {
  db.run('DELETE FROM Procedures WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

// Facilities
app.get('/api/facilities', (req, res) => {
  db.all('SELECT * FROM Facilities', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/facilities', (req, res) => {
  const { name, location, spd_dropoff_instructions, general_notes } = req.body;
  db.run(`
    INSERT INTO Facilities (name, location, spd_dropoff_instructions, general_notes)
    VALUES (?, ?, ?, ?)
  `, [name, location, spd_dropoff_instructions, general_notes], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

app.put('/api/facilities/:id', (req, res) => {
    const { name, location, spd_dropoff_instructions, general_notes } = req.body;
    db.run(`
      UPDATE Facilities SET name = ?, location = ?, spd_dropoff_instructions = ?, general_notes = ?
      WHERE id = ?
    `, [name, location, spd_dropoff_instructions, general_notes, req.params.id], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ updated: this.changes });
    });
  });


// Facility Overrides
app.get('/api/overrides', (req, res) => {
  db.all('SELECT * FROM Facility_Overrides', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/overrides', (req, res) => {
  const { procedure_id, facility_id, override_data } = req.body;
  db.run(`
    INSERT INTO Facility_Overrides (procedure_id, facility_id, override_data)
    VALUES (?, ?, ?)
  `, [procedure_id, facility_id, JSON.stringify(override_data)], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

app.put('/api/overrides/:id', (req, res) => {
    const { procedure_id, facility_id, override_data } = req.body;
    db.run(`
      UPDATE Facility_Overrides SET procedure_id = ?, facility_id = ?, override_data = ?
      WHERE id = ?
    `, [procedure_id, facility_id, JSON.stringify(override_data), req.params.id], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ updated: this.changes });
    });
  });

// Active Cases
app.get('/api/cases', (req, res) => {
  db.all(`
    SELECT Active_Cases.*, Procedures.name as procedure_name, Facilities.name as facility_name
    FROM Active_Cases
    LEFT JOIN Procedures ON Active_Cases.procedure_id = Procedures.id
    LEFT JOIN Facilities ON Active_Cases.facility_id = Facilities.id
  `, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/cases', (req, res) => {
  const { date, time, facility_id, procedure_id, status, case_notes } = req.body;
  db.run(`
    INSERT INTO Active_Cases (date, time, facility_id, procedure_id, status, case_notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [date, time, facility_id, procedure_id, status || 'Pending', case_notes || ''], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

app.put('/api/cases/:id', (req, res) => {
  const { status, mileage, case_notes } = req.body;
  let updateFields = [];
  let params = [];

  if (status !== undefined) {
    updateFields.push('status = ?');
    params.push(status);
  }
  if (mileage !== undefined) {
    updateFields.push('mileage = ?');
    params.push(mileage);
  }
  if (case_notes !== undefined) {
      updateFields.push('case_notes = ?');
      params.push(case_notes);
  }

  if (updateFields.length === 0) return res.json({ updated: 0 });

  params.push(req.params.id);

  db.run(`
    UPDATE Active_Cases SET ${updateFields.join(', ')}
    WHERE id = ?
  `, params, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ updated: this.changes });
  });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
