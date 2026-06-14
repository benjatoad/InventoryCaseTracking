import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

export default function TemplateBuilder() {
  const [procedures, setProcedures] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [formData, setFormData] = useState({ name: '', required_trays: '', pre_sterile_items: '', technical_notes: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [procRes, facRes] = await Promise.all([
        axios.get(`${API_URL}/procedures`),
        axios.get(`${API_URL}/facilities`)
      ]);
      setProcedures(procRes.data);
      setFacilities(facRes.data);
    } catch (error) {
      console.error("Error fetching data", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        required_trays: formData.required_trays.split(',').map(t => t.trim())
      };
      await axios.post(`${API_URL}/procedures`, payload);
      setFormData({ name: '', required_trays: '', pre_sterile_items: '', technical_notes: '' });
      fetchData();
    } catch (error) {
      console.error("Error saving procedure", error);
    }
  };

  return (
    <div>
      <h2>Template Builder</h2>

      <div className="card">
        <h3>Create New Procedure Template</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Procedure Name"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            required
          />
          <input
            type="text"
            placeholder="Required Trays (comma separated)"
            value={formData.required_trays}
            onChange={(e) => setFormData({...formData, required_trays: e.target.value})}
          />
          <input
            type="text"
            placeholder="Pre-Sterile Items"
            value={formData.pre_sterile_items}
            onChange={(e) => setFormData({...formData, pre_sterile_items: e.target.value})}
          />
          <textarea
            placeholder="Technical Notes"
            value={formData.technical_notes}
            onChange={(e) => setFormData({...formData, technical_notes: e.target.value})}
          />
          <button type="submit">Save Template</button>
        </form>
      </div>

      <div className="card">
        <h3>Existing Procedures</h3>
        <ul>
          {procedures.map(p => (
            <li key={p.id}>
              <strong>{p.name}</strong> - Trays: {p.required_trays}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
