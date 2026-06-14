import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import DailyActionList from '../components/DailyActionList';
import ScrubInScreen from '../components/ScrubInScreen';

export default function FieldView() {
  return (
    <div>
      <div style={{ marginBottom: '1rem', display: 'flex', gap: '1rem' }}>
        <Link to="">Daily Action List</Link>
      </div>
      <Routes>
        <Route path="" element={<DailyActionList />} />
        <Route path="scrub-in/:id" element={<ScrubInScreen />} />
      </Routes>
    </div>
  );
}
