import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom'
import AdminView from './pages/AdminView'
import FieldView from './pages/FieldView'
import './App.css'

function App() {
  return (
    <Router>
      <div className="app-container">
        <nav className="nav-bar">
          <Link to="/field">Field View (Mobile)</Link>
          <Link to="/admin">Admin View (PC)</Link>
        </nav>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/field" replace />} />
            <Route path="/admin/*" element={<AdminView />} />
            <Route path="/field/*" element={<FieldView />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
