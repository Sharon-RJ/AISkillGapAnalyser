import React, { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import axios from 'axios'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'

const API = ''

export default function AnalyzePage() {
  const navigate = useNavigate()

  // ── State ──────────────────────────────────────────────────────
  const [step, setStep] = useState(1) // 1: upload, 2: job
  const [file, setFile] = useState(null)
  const [uploadResult, setUploadResult] = useState(null)
  const [uploading, setUploading] = useState(false)

  const [jobs, setJobs] = useState([])
  const [selectedJobId, setSelectedJobId] = useState(null)
  const [customJobTitle, setCustomJobTitle] = useState('')
  const [customJobText, setCustomJobText] = useState('')
  const [jobInputMode, setJobInputMode] = useState('template') // 'template' | 'paste'

  const [analyzing, setAnalyzing] = useState(false)

  const [extractedRequiredSkills, setExtractedRequiredSkills] = useState([])
  const [customRequiredSkillInput, setCustomRequiredSkillInput] = useState('')
  const [isExtractingSkills, setIsExtractingSkills] = useState(false)

  // ── Load job templates ─────────────────────────────────────────
  useEffect(() => {
    axios.get(`${API}/api/jobs`)
      .then(r => setJobs(r.data.jobs))
      .catch(() => toast.error('Could not load job templates. Is the backend running?'))
  }, [])

  // ── Debounce Skill Extraction from customJobText ───────────────
  useEffect(() => {
    if (jobInputMode !== 'paste' || !customJobText.trim()) {
      setExtractedRequiredSkills([])
      return
    }

    const timer = setTimeout(async () => {
      setIsExtractingSkills(true)
      try {
        const { data } = await axios.post(`${API}/api/extract-skills`, {
          text: customJobText,
        })
        setExtractedRequiredSkills(data.skills)
      } catch (err) {
        console.error('Failed to extract skills dynamically:', err)
      } finally {
        setIsExtractingSkills(false)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [customJobText, jobInputMode])

  const handleRemoveExtractedSkill = (skillToRemove) => {
    setExtractedRequiredSkills(prev => prev.filter(s => s !== skillToRemove))
  }

  const handleAddCustomRequiredSkill = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      e.preventDefault()
      const trimmed = customRequiredSkillInput.trim()
      if (!trimmed) return
      if (extractedRequiredSkills.some(s => s.toLowerCase() === trimmed.toLowerCase())) {
        toast.error('Skill already added.')
        return
      }
      const formatted = trimmed.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
      setExtractedRequiredSkills(prev => [...prev, formatted])
      setCustomRequiredSkillInput('')
    }
  }

  // ── Dropzone ───────────────────────────────────────────────────
  const onDrop = useCallback(async (accepted, rejected) => {
    if (rejected && rejected.length > 0) {
      const errorMsg = rejected[0].errors.map(e => {
        if (e.code === 'file-invalid-type') {
          return 'Only PDF, DOCX, and TXT files are accepted.'
        }
        if (e.code === 'file-too-large') {
          return 'File is too large. Max size is 10MB.'
        }
        return e.message
      }).join(', ')
      toast.error(`❌ File rejected: ${errorMsg}`)
      return
    }

    const f = accepted[0]
    if (!f) return
    setFile(f)
    setUploading(true)
    setUploadResult(null)

    const form = new FormData()
    form.append('file', f)
    try {
      const { data } = await axios.post(`${API}/api/upload-resume`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setUploadResult(data)
      toast.success(`✅ Extracted ${data.total_skills} skills using ${data.method}`)
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed. Check backend.')
    } finally {
      setUploading(false)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/x-pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc', '.docx'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  })

  // ── Analyze ────────────────────────────────────────────────────
  const handleAnalyze = async () => {
    if (!uploadResult) return toast.error('Upload a resume first.')
    if (jobInputMode === 'template' && !selectedJobId) return toast.error('Select a job template.')
    if (jobInputMode === 'paste') {
      if (!customJobText.trim()) return toast.error('Paste a job description.')
      if (extractedRequiredSkills.length === 0) {
        return toast.error('Please specify at least one required skill for this role.')
      }
    }

    setAnalyzing(true)
    try {
      const payload = {
        resume_filename: uploadResult.filename,
        user_skills: uploadResult.skills,
        job_id: jobInputMode === 'template' ? selectedJobId : null,
        job_title: jobInputMode === 'template' ? undefined : (customJobTitle.trim() || 'Custom Job'),
        required_skills: jobInputMode === 'template' ? undefined : extractedRequiredSkills,
      }
      const { data } = await axios.post(`${API}/api/analyze`, payload)
      // Store in sessionStorage and navigate to results
      sessionStorage.setItem('analysisResult', JSON.stringify(data))
      navigate('/results')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed.')
    } finally {
      setAnalyzing(false)
    }
  }

  // ── Render ─────────────────────────────────────────────────────
  return (
    <div className="page py-8">
      <div className="container">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Analyze Your Resume</h1>
          <p>Upload → Select Job → Get AI Analysis</p>
        </div>

        {/* Step Indicator */}
        <div className="flex justify-center gap-4 mb-8">
          {['Upload Resume', 'Select Job', 'Get Results'].map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div style={{
                width: 28, height: 28,
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8rem', fontWeight: 700,
                background: step > i + 1
                  ? 'var(--success)'
                  : step === i + 1
                    ? 'linear-gradient(135deg, var(--primary), var(--primary-dark))'
                    : 'var(--bg-card)',
                border: step <= i + 1 ? '1px solid var(--border)' : 'none',
                color: 'white',
              }}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span style={{
                fontSize: '0.8rem',
                color: step === i + 1 ? 'var(--text-primary)' : 'var(--text-muted)',
                fontWeight: step === i + 1 ? 600 : 400,
              }}>{label}</span>
              {i < 2 && <span style={{ color: 'var(--border-light)' }}>›</span>}
            </div>
          ))}
        </div>

        <div className="grid-2" style={{ gap: 32 }}>
          {/* ── LEFT: Resume Upload ─────────────────────────── */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', fontWeight: 700, color: 'white',
              }}>1</div>
              <h2 style={{ fontSize: '1.1rem' }}>Upload Your Resume</h2>
            </div>

            {/* Drop Zone */}
            <div
              {...getRootProps()}
              className={`upload-zone ${isDragActive ? 'active' : ''} ${uploadResult ? 'success' : ''}`}
            >
              <input {...getInputProps()} id="resume-file-input" />
              <AnimatePresence mode="wait">
                {uploading ? (
                  <motion.div key="uploading" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className="spinner" style={{ margin: '0 auto 16px' }} />
                    <p>Analyzing with spaCy NLP...</p>
                  </motion.div>
                ) : uploadResult ? (
                  <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                    <div style={{ fontSize: '3rem', marginBottom: '12px' }}>✅</div>
                    <h3 style={{ color: 'var(--success-light)', marginBottom: '4px' }}>
                      {uploadResult.filename}
                    </h3>
                    <p style={{ margin: '0 0 12px' }}>
                      Found <strong style={{ color: 'var(--text-primary)' }}>{uploadResult.total_skills}</strong> skills
                      via <span className="badge badge-primary">{uploadResult.method}</span>
                    </p>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={e => { e.stopPropagation(); setUploadResult(null); setFile(null); setStep(1) }}
                    >
                      Change File
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📄</div>
                    <h3 style={{ marginBottom: '8px' }}>
                      {isDragActive ? 'Drop it here!' : 'Drag & drop your resume'}
                    </h3>
                    <p style={{ marginBottom: '16px' }}>or click to browse</p>
                    <span className="badge badge-primary">PDF · DOCX · TXT · up to 10MB</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Extracted Skills Preview */}
            {uploadResult && (
              <motion.div
                className="card card-body mt-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h4 className="mb-3">🧬 Extracted Skills ({uploadResult.total_skills})</h4>
                {Object.entries(uploadResult.by_category || {}).map(([cat, skills]) => (
                  <div key={cat} className="mb-3">
                    <div className="text-xs font-bold text-muted mb-2" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {cat}
                    </div>
                    <div className="skill-tags">
                      {skills.map(s => (
                        <span key={s} className="skill-chip skill-chip-neutral">{s}</span>
                      ))}
                    </div>
                  </div>
                ))}
                {(!uploadResult.by_category || Object.keys(uploadResult.by_category).length === 0) && (
                  <p style={{ color: 'var(--warning-light)', fontSize: '0.875rem' }}>
                    ⚠️ No matching skills detected. Try a more detailed resume.
                  </p>
                )}
              </motion.div>
            )}
          </div>

          {/* ── RIGHT: Job Selection ────────────────────────── */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: step >= 2
                  ? 'linear-gradient(135deg, var(--primary), var(--primary-dark))'
                  : 'var(--bg-card)',
                border: step < 2 ? '1px solid var(--border)' : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', fontWeight: 700, color: 'white',
              }}>2</div>
              <h2 style={{ fontSize: '1.1rem' }}>Choose a Job Role</h2>
            </div>

            {/* Toggle: Template / Paste */}
            <div className="flex gap-2 mb-4">
              {['template', 'paste'].map(mode => (
                <button
                  key={mode}
                  id={`job-mode-${mode}`}
                  className={`btn btn-sm ${jobInputMode === mode ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setJobInputMode(mode)}
                >
                  {mode === 'template' ? '📋 Use Template' : '✏️ Paste JD'}
                </button>
              ))}
            </div>

            {jobInputMode === 'template' ? (
              /* Job Template Grid */
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 12,
                maxHeight: '480px',
                overflowY: 'auto',
              }}>
                {jobs.map(job => (
                  <div
                    key={job.id}
                    id={`job-card-${job.id}`}
                    className={`job-card ${selectedJobId === job.id ? 'selected' : ''}`}
                    onClick={() => setSelectedJobId(job.id)}
                  >
                    <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{job.icon}</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px', color: 'var(--text-primary)' }}>
                      {job.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {job.required_skills.length} required skills
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Manual Paste */
              <div>
                <input
                  id="custom-job-title"
                  placeholder="Job Title (e.g., Full Stack Developer)"
                  value={customJobTitle}
                  onChange={e => setCustomJobTitle(e.target.value)}
                  className="mb-3"
                />
                <textarea
                  id="custom-job-description"
                  placeholder="Paste the full job description here. The AI will extract required skills from the text..."
                  value={customJobText}
                  onChange={e => setCustomJobText(e.target.value)}
                  rows={8}
                  className="mb-3"
                />

                {/* Real-time Extracted Required Skills */}
                <div className="card card-body mb-3" style={{ background: 'var(--bg-surface)' }}>
                  <div className="flex justify-between items-center mb-2">
                    <h4 style={{ margin: 0, fontSize: '0.9rem' }}>🎯 Required Skills for Analysis ({extractedRequiredSkills.length})</h4>
                    {isExtractingSkills && <span className="text-xs text-muted">Analyzing description...</span>}
                  </div>
                  
                  {extractedRequiredSkills.length > 0 ? (
                    <div className="skill-tags mb-3">
                      {extractedRequiredSkills.map(s => (
                        <span key={s} className="skill-chip skill-chip-matched" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {s}
                          <button 
                            type="button" 
                            onClick={() => handleRemoveExtractedSkill(s)}
                            style={{ 
                              background: 'none', border: 'none', color: 'inherit', 
                              cursor: 'pointer', padding: 0, fontSize: '0.9rem', fontWeight: 'bold',
                              lineHeight: 1
                            }}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: 'var(--warning-light)', fontSize: '0.8rem', margin: '0 0 12px' }}>
                      ⚠️ No matching skills detected in text yet. You must add at least one required skill below to proceed.
                    </p>
                  )}

                  {/* Add manual skill input */}
                  <div className="flex gap-2">
                    <input
                      id="custom-skill-input"
                      type="text"
                      placeholder="Add custom required skill (e.g., Docker)"
                      value={customRequiredSkillInput}
                      onChange={e => setCustomRequiredSkillInput(e.target.value)}
                      onKeyDown={handleAddCustomRequiredSkill}
                      style={{ flex: 1, padding: '6px 12px', fontSize: '0.85rem' }}
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={handleAddCustomRequiredSkill}
                      style={{ padding: '0 16px' }}
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Selected Job Preview */}
            {jobInputMode === 'template' && selectedJobId && (() => {
              const job = jobs.find(j => j.id === selectedJobId)
              if (!job) return null
              return (
                <motion.div
                  className="card card-body mt-4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span style={{ fontSize: '1.2rem' }}>{job.icon}</span>
                    <strong>{job.title}</strong>
                  </div>
                  <p style={{ fontSize: '0.8rem', marginBottom: '12px', lineHeight: 1.5 }}>{job.description}</p>
                  <div className="skill-tags">
                    {job.required_skills.map(s => (
                      <span key={s} className="skill-chip skill-chip-neutral" style={{ fontSize: '0.7rem' }}>{s}</span>
                    ))}
                  </div>
                </motion.div>
              )
            })()}

            {/* Analyze Button */}
            <motion.button
              id="analyze-button"
              className="btn btn-primary btn-lg w-full mt-6"
              onClick={handleAnalyze}
              disabled={
                analyzing || !uploadResult ||
                (jobInputMode === 'template' && !selectedJobId) ||
                (jobInputMode === 'paste' && (!customJobText.trim() || extractedRequiredSkills.length === 0))
              }
              whileTap={{ scale: 0.97 }}
            >
              {analyzing ? (
                <><div className="spinner" /> Analyzing...</>
              ) : (
                '⚡ Analyze Skill Gap'
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  )
}
