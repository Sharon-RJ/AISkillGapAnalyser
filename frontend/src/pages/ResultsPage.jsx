import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'

export default function ResultsPage() {
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    const stored = sessionStorage.getItem('analysisResult')
    if (stored) setResult(JSON.parse(stored))
    else navigate('/analyze')
  }, [navigate])

  if (!result) return (
    <div className="page flex items-center justify-center">
      <div className="spinner" />
    </div>
  )

  const {
    match_score, verdict, verdict_color,
    matched_skills, missing_skills, bonus_skills,
    skills_summary, job_title, resume_filename,
    recommended_role, next_role,
    recommendations,
  } = result

  const colorMap = {
    success: 'var(--success)',
    primary: 'var(--primary)',
    warning: 'var(--warning)',
    danger: 'var(--danger)',
  }
  const scoreColor = colorMap[verdict_color] || 'var(--primary)'

  const tabs = ['overview', 'missing', 'roadmap', 'career']

  return (
    <div className="page py-8">
      <div className="container">

        {/* ── Results Header ──────────────────────────────────────── */}
        <motion.div
          className="result-header mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="grid-2" style={{ alignItems: 'center', gap: 40 }}>
            {/* Score Circle */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 160, height: 160 }}>
                <CircularProgressbar
                  value={match_score}
                  text={`${match_score}%`}
                  styles={buildStyles({
                    pathColor: scoreColor,
                    textColor: 'var(--text-primary)',
                    trailColor: 'rgba(255,255,255,0.08)',
                    pathTransitionDuration: 1.2,
                    textSize: '20px',
                  })}
                />
              </div>
              <div>
                <span className={`badge badge-${verdict_color === 'success' ? 'success' : verdict_color === 'warning' ? 'warning' : verdict_color === 'danger' ? 'danger' : 'primary'}`}
                  style={{ fontSize: '0.9rem', padding: '6px 16px' }}>
                  {verdict}
                </span>
              </div>
            </div>

            {/* Summary Text */}
            <div style={{ textAlign: 'left' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                Analysis for
              </div>
              <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>{job_title}</h1>
              <p style={{ marginBottom: 20, fontSize: '0.85rem' }}>Resume: {resume_filename}</p>

              {/* Skill summary stats */}
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                <div className="stat-card" style={{ flex: 1, minWidth: 80 }}>
                  <div className="stat-value text-success">{skills_summary.total_matched}</div>
                  <div className="stat-label">Matched</div>
                </div>
                <div className="stat-card" style={{ flex: 1, minWidth: 80 }}>
                  <div className="stat-value text-danger">{skills_summary.total_missing}</div>
                  <div className="stat-label">Missing</div>
                </div>
                <div className="stat-card" style={{ flex: 1, minWidth: 80 }}>
                  <div className="stat-value text-warning">{skills_summary.total_bonus}</div>
                  <div className="stat-label">Bonus</div>
                </div>
                <div className="stat-card" style={{ flex: 1, minWidth: 80 }}>
                  <div className="stat-value" style={{ color: 'var(--text-primary)' }}>{skills_summary.total_required}</div>
                  <div className="stat-label">Required</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Tabs ────────────────────────────────────────────────── */}
        <div className="flex gap-2 mb-6">
          {tabs.map(tab => (
            <button
              key={tab}
              id={`tab-${tab}`}
              className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setActiveTab(tab)}
              style={{ textTransform: 'capitalize' }}
            >
              {tab === 'overview' ? '📊 Overview'
                : tab === 'missing' ? '❌ Missing Skills'
                  : tab === 'roadmap' ? '🗺️ Learning Roadmap'
                    : '🎯 Career Path'}
            </button>
          ))}
        </div>

        {/* ── Overview Tab ────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <div className="grid-2" style={{ gap: 24 }}>
              {/* Matched */}
              <div className="card card-body">
                <h3 className="mb-3" style={{ color: 'var(--success-light)' }}>✅ Skills You Have ({matched_skills.length})</h3>
                {matched_skills.length === 0
                  ? <p className="text-muted text-sm">None matched — consider adding more technologies to your resume.</p>
                  : (
                    <div className="skill-tags">
                      {matched_skills.map(s => (
                        <span key={s} className="skill-chip skill-chip-matched">{s}</span>
                      ))}
                    </div>
                  )}
              </div>

              {/* Missing */}
              <div className="card card-body">
                <h3 className="mb-3" style={{ color: 'var(--danger-light)' }}>❌ Skills You Need ({missing_skills.length})</h3>
                {missing_skills.length === 0
                  ? <p style={{ color: 'var(--success-light)', fontSize: '0.875rem' }}>🎉 You meet all requirements!</p>
                  : (
                    <div className="skill-tags">
                      {missing_skills.map(s => (
                        <span key={s} className="skill-chip skill-chip-missing">{s}</span>
                      ))}
                    </div>
                  )}
              </div>

              {/* Bonus */}
              {bonus_skills?.length > 0 && (
                <div className="card card-body">
                  <h3 className="mb-3" style={{ color: 'var(--warning-light)' }}>⭐ Bonus Skills ({bonus_skills.length})</h3>
                  <p className="text-sm mb-3">Skills you have that aren't required — great additional value!</p>
                  <div className="skill-tags">
                    {bonus_skills.map(s => (
                      <span key={s} className="skill-chip skill-chip-bonus">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Progress to 100% */}
              <div className="card card-body">
                <h3 className="mb-3">📈 Progress to Full Match</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { label: 'Matched', value: skills_summary.total_matched, total: skills_summary.total_required, color: 'var(--success)' },
                    { label: 'Missing', value: skills_summary.total_missing, total: skills_summary.total_required, color: 'var(--danger)' },
                  ].map(item => (
                    <div key={item.label}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm" style={{ color: item.color }}>{item.label}</span>
                        <span className="text-sm font-bold" style={{ color: item.color }}>{item.value}/{item.total}</span>
                      </div>
                      <div className="progress-bar-track">
                        <motion.div
                          className="progress-bar-fill"
                          style={{ background: item.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${(item.value / (item.total || 1)) * 100}%` }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Missing Skills Tab ──────────────────────────────────── */}
        {activeTab === 'missing' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {missing_skills.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🎉</div>
                <h3>Perfect Match!</h3>
                <p>You have all the required skills for this role.</p>
              </div>
            ) : (
              <div>
                <p className="mb-6">
                  You are missing <strong style={{ color: 'var(--danger-light)' }}>{missing_skills.length} skills</strong> for the{' '}
                  <strong>{job_title}</strong> role. Learning these will boost your score to 100%.
                </p>
                <div className="skill-tags mb-4">
                  {missing_skills.map(s => (
                    <motion.span
                      key={s}
                      className="skill-chip skill-chip-missing"
                      style={{ fontSize: '0.875rem', padding: '8px 16px' }}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      {s}
                    </motion.span>
                  ))}
                </div>
                <button className="btn btn-primary mt-4" onClick={() => setActiveTab('roadmap')}>
                  🗺️ View Learning Roadmap →
                </button>
              </div>
            )}
          </motion.div>
        )}

        {/* ── Roadmap Tab ─────────────────────────────────────────── */}
        {activeTab === 'roadmap' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {recommendations?.roadmap?.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🎉</div>
                <p>No learning needed — you have all required skills!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <p className="mb-2">
                  Personalized learning path for your <strong>{missing_skills.length}</strong> missing skills:
                </p>
                {(recommendations?.roadmap || []).map((item, i) => (
                  <motion.div
                    key={item.skill}
                    className="roadmap-item"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08, duration: 0.4 }}
                  >
                    <div className="roadmap-number">{i + 1}</div>
                    <div style={{ flex: 1 }}>
                      <div className="flex items-center gap-2 mb-1">
                        <span>{item.icon}</span>
                        <strong style={{ color: 'var(--text-primary)' }}>{item.skill}</strong>
                        <span className={`badge ${item.difficulty === 'Beginner' ? 'badge-success' : item.difficulty === 'Advanced' ? 'badge-danger' : 'badge-primary'}`}>
                          {item.difficulty}
                        </span>
                        <span className="badge badge-warning">{item.duration}</span>
                      </div>
                      <p style={{ fontSize: '0.85rem', margin: '0 0 10px' }}>{item.course}</p>
                      <div className="flex gap-2 flex-wrap">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-sm"
                          style={{ textDecoration: 'none' }}
                        >
                          {item.platform} →
                        </a>
                        <a
                          href={item.free_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-ghost btn-sm"
                          style={{ textDecoration: 'none' }}
                        >
                          🆓 {item.free_resource}
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* ── Career Tab ──────────────────────────────────────────── */}
        {activeTab === 'career' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="grid-2" style={{ gap: 24 }}>
              {/* Current Recommendation */}
              <div className="card card-body" style={{
                background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(168,85,247,0.1))',
                borderColor: 'rgba(59,130,246,0.3)',
              }}>
                <div style={{ fontSize: '2rem', marginBottom: 12 }}>🎯</div>
                <div className="text-xs text-muted mb-2" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Recommended Role Now
                </div>
                <h2 style={{ marginBottom: 8 }}>{recommended_role}</h2>
                <p className="text-sm">Based on your current skill profile of {result.user_skills?.length || 0} detected skills.</p>
              </div>

              {/* After Learning */}
              <div className="card card-body" style={{
                background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(6,182,212,0.1))',
                borderColor: 'rgba(16,185,129,0.3)',
              }}>
                <div style={{ fontSize: '2rem', marginBottom: 12 }}>🚀</div>
                <div className="text-xs text-muted mb-2" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  After Completing Roadmap
                </div>
                <h2 style={{ marginBottom: 8 }}>{next_role}</h2>
                <p className="text-sm">Complete the learning roadmap to unlock this next career milestone.</p>
              </div>

              {/* AI Career Path */}
              {recommendations?.career && (
                <div className="card card-body" style={{ gridColumn: '1 / -1' }}>
                  <h3 className="mb-4">📈 Your AI-Powered Career Path</h3>
                  <div className="flex items-center gap-4 flex-wrap">
                    {(recommendations.career.recommended_roles || []).map((role, i) => (
                      <React.Fragment key={role}>
                        <div style={{
                          padding: '12px 20px',
                          background: 'rgba(59,130,246,0.1)',
                          border: '1px solid rgba(59,130,246,0.3)',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          color: 'var(--primary-light)',
                        }}>{role}</div>
                        <span style={{ color: 'var(--primary)', fontSize: '1.2rem' }}>→</span>
                      </React.Fragment>
                    ))}
                    <div style={{
                      padding: '12px 20px',
                      background: 'rgba(16,185,129,0.1)',
                      border: '1px solid rgba(16,185,129,0.3)',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      color: 'var(--success-light)',
                    }}>{recommendations.career.growth_path}</div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ── Actions ──────────────────────────────────────────────── */}
        <div className="flex gap-3 mt-8">
          <button className="btn btn-ghost" onClick={() => navigate('/analyze')}>
            ← Analyze Another
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            📊 View Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}
