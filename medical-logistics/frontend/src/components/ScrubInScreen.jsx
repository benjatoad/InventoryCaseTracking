import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:3001/api';

export default function ScrubInScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [caseData, setCaseData] = useState(null);
  const [preferences, setPreferences] = useState({});
  const [procedure, setProcedure] = useState(null);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      // 1. Fetch preferences
      const prefRes = await axios.get(`${API_URL}/preferences`);
      setPreferences(prefRes.data || {});

      // 2. Fetch all cases and find ours
      const casesRes = await axios.get(`${API_URL}/cases`);
      const currentCase = casesRes.data.find(c => c.id.toString() === id);
      setCaseData(currentCase);

      if (currentCase) {
        // 3. Fetch procedure details
        const procRes = await axios.get(`${API_URL}/procedures/${currentCase.procedure_id}`);
        setProcedure(procRes.data);
      }
    } catch (error) {
      console.error("Error fetching scrub-in data", error);
    }
  };

  const handleAppendNote = async () => {
    if (!newNote.trim()) return;
    try {
      const updatedNotes = caseData.case_notes ? `${caseData.case_notes}\n${newNote}` : newNote;
      await axios.put(`${API_URL}/cases/${id}`, { case_notes: updatedNotes });
      setNewNote('');
      fetchData(); // refresh
    } catch (error) {
      console.error("Error appending note", error);
    }
  };

  if (!caseData || !procedure) return <div>Loading...</div>;

  return (
    <div>
      <button onClick={() => navigate('/field')} style={{ backgroundColor: '#6c757d', marginBottom: '1rem' }}>
        &larr; Back to List
      </button>

      <h2>Scrub-In View: {procedure.name}</h2>
      <p><strong>Facility:</strong> {caseData.facility_name}</p>

      <div className="card" style={{ backgroundColor: '#fff3cd', borderColor: '#ffeeba' }}>
        <h3>Doctor's Global Preferences</h3>
        <p><strong>Name:</strong> {preferences.doctor_name || 'Not set'}</p>
        <p><strong>Standing Orders:</strong> {preferences.standing_orders || 'None'}</p>
        <p><strong>Preferences:</strong> {preferences.preferences || 'None'}</p>
      </div>

      <div className="card">
        <h3>Procedure Technical Notes</h3>
        <p>{procedure.technical_notes || 'No technical notes.'}</p>
        <p><strong>Pre-Sterile Items:</strong> {procedure.pre_sterile_items}</p>
        <p><strong>Required Trays:</strong> {procedure.required_trays}</p>
      </div>

      <div className="card">
        <h3>Mid-Surgery Notes</h3>
        <div style={{ whiteSpace: 'pre-wrap', backgroundColor: '#f8f9fa', padding: '10px', borderRadius: '4px', minHeight: '50px', marginBottom: '1rem' }}>
          {caseData.case_notes || 'No mid-surgery notes yet.'}
        </div>

        <textarea
          placeholder="Append a new note mid-surgery..."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          rows="3"
        />
        <button onClick={handleAppendNote} style={{ width: '100%' }}>Append Note</button>
      </div>
    </div>
  );
}
