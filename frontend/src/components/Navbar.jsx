import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <div className="nav-logo" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
          ⚡ SkillGap AI
        </div>

        {/* Links */}
        <ul className="nav-links">
          <li>
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/analyze" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Analyze
            </NavLink>
          </li>
          <li>
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Dashboard
            </NavLink>
          </li>
        </ul>

        {/* CTA */}
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/analyze')}>
          Get Started →
        </button>
      </div>
    </nav>
  )
}
