import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts'

const API = ''

// Custom Recharts tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 8,
      padding: '10px 14px',
      fontSize: '0.8rem',
    }}>
      <p style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text-primary)' }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null)
  const [selected, setSelected] = useState(null)  // selected analysis for detail

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    setLoading(true)
    try {
      const { data } = await axios.get(`${API}/api/history`)
      setHistory(data.history)
      if (data.history.length > 0) setSelected(data.history[0])
    } catch {
      toast.error('Could not load history. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  const deleteAnalysis = async (id) => {
    setDeleting(id)
    try {
      await axios.delete(`${API}/api/history/${id}`)
      toast.success('Analysis deleted.')
      fetchHistory()
    } catch {
      toast.error('Failed to delete.')
    } finally {
      setDeleting(null)
    }
  }

  // ── Derived Chart Data ────────────────────────────────────────
  const radarData = selected
    ? [
        { skill: 'Matched', A: selected.matched_skills.length, fullMark: selected.required_skills.length },
        { skill: 'Missing', A: selected.missing_skills.length, fullMark: selected.required_skills.length },
        { skill: 'Match%', A: Math.round(selected.match_score), fullMark: 100 },
        { skill: 'Required', A: selected.required_skills.length, fullMark: 15 },
        { skill: 'User Total', A: selected.user_skills.length, fullMark: 20 },
      ]
    : []

  const barData = history.slice(0, 8).map(h => ({
    name: h.job_title.replace(' Intern', '').replace('Developer', 'Dev').substring(0, 14),
    Score: h.match_score,
    Matched: h.matched_skills.length,
    Missing: h.missing_skills.length,
  }))

  const avgScore = history.length
    ? Math.round(history.reduce((s, h) => s + h.match_score, 0) / history.length)
    : 0

  const bestScore = history.length
    ? Math.max(...history.map(h => h.match_score))
    : 0

  return (
    <div className="page py-8">
      <div className="container">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 style={{ fontSize: '2rem', marginBottom: '4px' }}>📊 Analytics Dashboard</h1>
            <p>Track your skill growth and past analyses</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/analyze')}>
            + New Analysis
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center" style={{ minHeight: 300 }}>
            <div className="spinner" style={{ width: 40, height: 40 }} />
          </div>
        ) : history.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3>No analyses yet</h3>
            <p style={{ marginBottom: 24 }}>Upload your resume and analyze a job role to see your data here.</p>
            <button className="btn btn-primary" onClick={() => navigate('/analyze')}>
              Start First Analysis →
            </button>
          </div>
        ) : (
          <>
            {/* ── Top Stats ─────────────────────────────────────── */}
            <div className="grid-4 mb-8">
              {[
                { label: 'Total Analyses', value: history.length, color: 'var(--primary-light)', icon: '📋' },
                { label: 'Average Score', value: `${avgScore}%`, color: 'var(--success-light)', icon: '📈' },
                { label: 'Best Score', value: `${bestScore}%`, color: 'var(--warning-light)', icon: '🏆' },
                { label: 'Jobs Analyzed', value: new Set(history.map(h => h.job_title)).size, color: 'var(--purple)', icon: '💼' },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  className="stat-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>{stat.icon}</div>
                  <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
                  <div className="stat-label">{stat.label}</div>
                </motion.div>
              ))}
            </div>

            {/* ── Charts ────────────────────────────────────────── */}
            <div className="grid-2 mb-8" style={{ gap: 24 }}>
              {/* Bar Chart */}
              <div className="chart-card">
                <div className="chart-title">Match Scores per Job</div>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={barData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '0.75rem', color: 'var(--text-muted)' }} />
                    <Bar dataKey="Score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Matched" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Missing" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Radar Chart */}
              <div className="chart-card">
                <div className="chart-title">
                  Skill Radar — {selected?.job_title || 'Latest Analysis'}
                </div>
                {selected ? (
                  <ResponsiveContainer width="100%" height={240}>
                    <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                      <PolarGrid stroke="rgba(255,255,255,0.08)" />
                      <PolarAngleAxis dataKey="skill" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                      <Radar
                        name="Analysis"
                        dataKey="A"
                        stroke="#3b82f6"
                        fill="#3b82f6"
                        fillOpacity={0.25}
                      />
                      <Tooltip content={<CustomTooltip />} />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="empty-state" style={{ padding: '40px 0' }}>
                    <p>Select an analysis to see radar.</p>
                  </div>
                )}
              </div>
            </div>

            {/* ── History Table ──────────────────────────────────── */}
            <div className="chart-card">
              <div className="chart-title">Analysis History</div>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Resume</th>
                      <th>Job Role</th>
                      <th>Score</th>
                      <th>Matched</th>
                      <th>Missing</th>
                      <th>Recommended Role</th>
                      <th>Date</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((h) => (
                      <tr
                        key={h.id}
                        style={{
                          cursor: 'pointer',
                          background: selected?.id === h.id ? 'rgba(59,130,246,0.05)' : 'transparent',
                        }}
                        onClick={() => setSelected(h)}
                      >
                        <td style={{ color: 'var(--text-primary)', fontWeight: 500, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {h.resume_filename}
                        </td>
                        <td style={{ color: 'var(--text-primary)' }}>{h.job_title}</td>
                        <td>
                          <span style={{
                            fontWeight: 700,
                            color: h.match_score >= 80 ? 'var(--success-light)'
                              : h.match_score >= 60 ? 'var(--primary-light)'
                                : h.match_score >= 40 ? 'var(--warning-light)'
                                  : 'var(--danger-light)',
                          }}>
                            {h.match_score}%
                          </span>
                        </td>
                        <td><span className="badge badge-success">{h.matched_skills.length}</span></td>
                        <td><span className="badge badge-danger">{h.missing_skills.length}</span></td>
                        <td style={{ fontSize: '0.8rem' }}>{h.recommended_role}</td>
                        <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {new Date(h.created_at).toLocaleDateString()}
                        </td>
                        <td>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '4px 10px', fontSize: '0.75rem', color: 'var(--danger-light)' }}
                            onClick={e => { e.stopPropagation(); deleteAnalysis(h.id) }}
                            disabled={deleting === h.id}
                          >
                            {deleting === h.id ? '...' : '🗑️'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ── Selected Detail ────────────────────────────────── */}
            {selected && (
              <motion.div
                className="card card-body mt-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={selected.id}
              >
                <h3 className="mb-4">
                  🔍 Detail: {selected.job_title} · <span style={{ color: 'var(--primary-light)' }}>{selected.match_score}%</span>
                </h3>
                <div className="grid-2" style={{ gap: 24 }}>
                  <div>
                    <h4 className="mb-2" style={{ color: 'var(--success-light)' }}>✅ Matched Skills</h4>
                    <div className="skill-tags">
                      {selected.matched_skills.map(s => (
                        <span key={s} className="skill-chip skill-chip-matched">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="mb-2" style={{ color: 'var(--danger-light)' }}>❌ Missing Skills</h4>
                    <div className="skill-tags">
                      {selected.missing_skills.map(s => (
                        <span key={s} className="skill-chip skill-chip-missing">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
