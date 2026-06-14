import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

export default function ScheduleDashboard() {
  const [cases, setCases] = useState([]);
  const [procedures, setProcedures] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [formData, setFormData] = useState({ date: '', time: '', facility_id: '', procedure_id: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [casesRes, procRes, facRes] = await Promise.all([
        axios.get(`${API_URL}/cases`),
        axios.get(`${API_URL}/procedures`),
        axios.get(`${API_URL}/facilities`)
      ]);
      setCases(casesRes.data);
      setProcedures(procRes.data);
      setFacilities(facRes.data);
    } catch (error) {
      console.error("Error fetching data", error);
    }
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/cases`, {
        ...formData,
        status: 'Pending'
      });
      fetchData();
    } catch (error) {
      console.error("Error scheduling case", error);
    }
  };

  return (
    <div>
      <h2>Schedule Dashboard</h2>

      <div className="card">
        <h3>Schedule New Case</h3>
        <form onSubmit={handleSchedule}>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({...formData, date: e.target.value})}
            required
          />
          <input
            type="time"
            value={formData.time}
            onChange={(e) => setFormData({...formData, time: e.target.value})}
          />
          <select
            value={formData.facility_id}
            onChange={(e) => setFormData({...formData, facility_id: e.target.value})}
            required
          >
            <option value="">Select Facility</option>
            {facilities.map(f => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
          <select
            value={formData.procedure_id}
            onChange={(e) => setFormData({...formData, procedure_id: e.target.value})}
            required
          >
            <option value="">Select Procedure</option>
            {procedures.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button type="submit">Schedule</button>
        </form>
      </div>

      <div className="card">
        <h3>Upcoming Cases</h3>
        {cases.length === 0 ? <p>No cases scheduled.</p> : (
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Date/Time</th>
                <th>Facility</th>
                <th>Procedure</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {cases.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td>{c.date} {c.time}</td>
                  <td>{c.facility_name}</td>
                  <td>{c.procedure_name}</td>
                  <td>{c.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
