import { useState, useEffect } from 'react'
import './EmailModal.css'

interface EmailModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (email: string) => void
  previousValues?: number[]
  chartName: string
}

export default function EmailModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  previousValues,
  chartName 
}: EmailModalProps) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setEmail('')
      setError('')
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address')
      return
    }
    onSubmit(email)
    setEmail('')
    setError('')
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        <h2>Enter Your Email</h2>
        {previousValues && (
          <div className="previous-values">
            <p>You have previous values for {chartName}:</p>
            <div className="values-preview">
              {previousValues.map((val, idx) => (
                <span key={idx}>{val}</span>
              ))}
            </div>
            <p className="confirm-text">Do you want to overwrite these values?</p>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            className={error ? 'error' : ''}
          />
          {error && <p className="error-message">{error}</p>}
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

