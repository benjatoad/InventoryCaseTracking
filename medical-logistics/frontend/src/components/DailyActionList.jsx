import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:3001/api';

export default function DailyActionList() {
  const [cases, setCases] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [selectedFacility, setSelectedFacility] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [casesRes, facRes] = await Promise.all([
        axios.get(`${API_URL}/cases`),
        axios.get(`${API_URL}/facilities`)
      ]);
      // For demo, we just get all cases. In production, we'd filter by today's date.
      setCases(casesRes.data);
      setFacilities(facRes.data);
    } catch (error) {
      console.error("Error fetching data", error);
    }
  };

  const handleStatusChange = async (id, newStatus, promptMileage) => {
    let mileage = null;
    if (promptMileage) {
      const input = window.prompt("Enter mileage for this drop-off:");
      if (input) mileage = parseFloat(input);
    }

    try {
      await axios.put(`${API_URL}/cases/${id}`, { status: newStatus, mileage });
      fetchData();
    } catch (error) {
      console.error("Error updating status", error);
    }
  };

  const filteredCases = selectedFacility
    ? cases.filter(c => c.facility_id.toString() === selectedFacility)
    : cases;

  return (
    <div>
      <h2>Daily Action List</h2>

      <div style={{ marginBottom: '1rem' }}>
        <select
          value={selectedFacility}
          onChange={(e) => setSelectedFacility(e.target.value)}
          style={{ width: '100%', padding: '12px', fontSize: '16px' }}
        >
          <option value="">All Facilities</option>
          {facilities.map(f => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
      </div>

      {filteredCases.map(c => (
        <div key={c.id} className="card">
          <h3>{c.procedure_name} @ {c.facility_name}</h3>
          <p><strong>Time:</strong> {c.time} | <strong>Status:</strong> {c.status}</p>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => handleStatusChange(c.id, 'Dropped Off', true)}
              style={{ flex: 1, backgroundColor: c.status === 'Dropped Off' ? '#28a745' : '#007bff' }}
            >
              Mark Dropped Off
            </button>
            <button
              onClick={() => handleStatusChange(c.id, 'Retrieved', false)}
              style={{ flex: 1, backgroundColor: c.status === 'Retrieved' ? '#6c757d' : '#007bff' }}
            >
              Mark Retrieved
            </button>
            <button
              onClick={() => navigate(`/field/scrub-in/${c.id}`)}
              style={{ flex: 1, backgroundColor: '#17a2b8' }}
            >
              Scrub-In View
            </button>
          </div>
        </div>
      ))}
      {filteredCases.length === 0 && <p>No cases found.</p>}
    </div>
  );
}
