import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import TemplateBuilder from '../components/TemplateBuilder';
import ScheduleDashboard from '../components/ScheduleDashboard';

export default function AdminView() {
  return (
    <div>
      <h1>Admin Dashboard (PC)</h1>
      <div style={{ marginBottom: '1rem', display: 'flex', gap: '1rem' }}>
        <Link to="templates">Template Builder</Link>
        <Link to="schedule">Schedule Dashboard</Link>
      </div>
      <Routes>
        <Route path="templates" element={<TemplateBuilder />} />
        <Route path="schedule" element={<ScheduleDashboard />} />
        <Route path="/" element={<TemplateBuilder />} />
      </Routes>
    </div>
  );
}
