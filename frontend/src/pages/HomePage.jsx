import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const features = [
  {
    icon: '📄',
    color: '#3b82f6',
    title: 'Smart Resume Parsing',
    desc: 'Upload PDF or DOCX — our spaCy NLP engine automatically extracts your skills, experience, and tech stack.',
  },
  {
    icon: '🎯',
    color: '#a855f7',
    title: 'Precision Gap Detection',
    desc: 'AI compares your skills against 8+ job roles, identifying exactly which technologies you\'re missing.',
  },
  {
    icon: '📊',
    color: '#10b981',
    title: 'Match Score Calculator',
    desc: 'Get a % match score instantly. Know if you\'re at 60%, 80%, or 100% readiness for your target role.',
  },
  {
    icon: '🗺️',
    color: '#f59e0b',
    title: 'Personalized Roadmap',
    desc: 'Curated learning resources (Coursera, Udemy, freeCodeCamp) mapped to your specific missing skills.',
  },
  {
    icon: '🤖',
    color: '#f43f5e',
    title: 'Career Recommendation',
    desc: 'AI suggests the best-fit job role for your current skillset and your next career milestone.',
  },
  {
    icon: '📈',
    color: '#06b6d4',
    title: 'Analytics Dashboard',
    desc: 'Track your skill growth over time with interactive charts. See skill radar and comparison graphs.',
  },
]

const steps = [
  { icon: '📤', title: 'Upload Resume', desc: 'PDF or DOCX' },
  { icon: '🧠', title: 'AI Extracts Skills', desc: 'spaCy NLP engine' },
  { icon: '🔍', title: 'Choose Job Role', desc: 'Template or paste JD' },
  { icon: '📊', title: 'Get Analysis', desc: 'Score + roadmap' },
]

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="page">
      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="hero-section">
        <div className="hero-bg" />
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="hero-badge">
              <span>⚡</span> Powered by spaCy NLP + FastAPI
            </div>

            <h1 className="hero-title">
              Know Your Gaps.<br />
              <span className="gradient-text">Own Your Future.</span>
            </h1>

            <p className="hero-subtitle">
              Upload your resume, compare against top tech job descriptions, and get
              an AI-powered skill gap analysis with a personalized learning roadmap — in seconds.
            </p>

            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/analyze')}>
                🚀 Analyze My Resume
              </button>
              <button className="btn btn-ghost btn-lg" onClick={() => navigate('/dashboard')}>
                📊 View Dashboard
              </button>
            </div>

            {/* Stats */}
            <motion.div
              style={{
                display: 'flex', justifyContent: 'center', gap: '40px',
                marginTop: '56px', flexWrap: 'wrap',
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              {[
                { val: '500+', label: 'Skills in Database' },
                { val: '8+', label: 'Job Templates' },
                { val: '12', label: 'Skill Categories' },
                { val: '100%', label: 'Open Source' },
              ].map(s => (
                <div key={s.label} style={{ textAlign: 'center' }}>
                  <div style={{
                    fontSize: '1.75rem', fontWeight: 800,
                    fontFamily: 'var(--font-display)',
                    background: 'linear-gradient(135deg, var(--primary-light), var(--purple))',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}>{s.val}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────── */}
      <section style={{ padding: '80px 0', background: 'rgba(255,255,255,0.02)' }}>
        <div className="container">
          <h2 className="section-title text-center">How It Works</h2>
          <p className="section-subtitle text-center">Four simple steps to clarity</p>

          <div style={{ display: 'flex', gap: '0', overflowX: 'auto' }}>
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                className="step-item"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
              >
                <div className="step-number">{i + 1}</div>
                <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{step.icon}</div>
                <h4 style={{ marginBottom: '4px', color: 'var(--text-primary)' }}>{step.title}</h4>
                <p style={{ fontSize: '0.8rem', margin: 0 }}>{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────── */}
      <section style={{ padding: '80px 0' }}>
        <div className="container">
          <h2 className="section-title text-center">Everything You Need</h2>
          <p className="section-subtitle text-center">Full AI-powered career intelligence platform</p>

          <div className="grid-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                className="feature-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <div
                  className="feature-icon"
                  style={{ background: `${f.color}20` }}
                >
                  {f.icon}
                </div>
                <h3 style={{ marginBottom: '8px' }}>{f.title}</h3>
                <p style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────────── */}
      <section style={{ padding: '80px 0' }}>
        <div className="container">
          <motion.div
            style={{
              background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(168,85,247,0.15))',
              border: '1px solid rgba(59,130,246,0.25)',
              borderRadius: '24px',
              padding: '60px 40px',
              textAlign: 'center',
            }}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🚀</div>
            <h2 style={{ marginBottom: '12px' }}>Ready to Close Your Skill Gap?</h2>
            <p style={{ maxWidth: '480px', margin: '0 auto 32px', fontSize: '1rem' }}>
              Upload your resume in 30 seconds and get your personalized AI career analysis.
            </p>
            <button className="btn btn-primary btn-lg animate-pulse-glow" onClick={() => navigate('/analyze')}>
              Start Analysis →
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        textAlign: 'center', padding: '32px', borderTop: '1px solid var(--border)',
        color: 'var(--text-muted)', fontSize: '0.85rem',
      }}>
        <p>AI Skill Gap Analyzer · Built with FastAPI + spaCy + React · Sharon Joseph</p>
      </footer>
    </div>
  )
}
