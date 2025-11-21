'use client'

import { useState, useEffect } from 'react'
import { generateLedgerPDF } from './utils/pdfGenerator'

interface Party {
  id: string
  name: string
  email: string
}

const sampleParties: Party[] = [
  { id: '1', name: 'ABC Company Ltd', email: 'contact@abccompany.com' },
  { id: '2', name: 'XYZ Traders', email: 'info@xyztraders.com' },
  { id: '3', name: 'Global Enterprises', email: 'sales@globalent.com' },
  { id: '4', name: 'Tech Solutions Pvt Ltd', email: 'admin@techsol.com' },
  { id: '5', name: 'Prime Industries', email: 'contact@primeindustries.com' },
]

export default function Home() {
  const [selectedParty, setSelectedParty] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('Tax Invoice & Ledger Statement')
  const [body, setBody] = useState(
    'Dear Sir/Madam,\n\nPlease find attached:\n1) Tax Invoice\n2) Ledger Statement\n\nRegards,\n[Your Company Name]'
  )
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const party = sampleParties.find(p => p.id === selectedParty)
    if (party) {
      setEmail(party.email)
    }
  }, [selectedParty])

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault()
        handleSendEmail()
      }
      if (e.key === 'Escape') {
        handleReset()
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [selectedParty, email, subject, body])

  const handleSendEmail = async () => {
    setMessage(null)

    if (!selectedParty) {
      setMessage({ type: 'error', text: 'Please select a Party Ledger' })
      return
    }

    if (!email.trim()) {
      setMessage({ type: 'error', text: 'Please enter an Email Address' })
      return
    }

    setIsLoading(true)

    try {
      const party = sampleParties.find(p => p.id === selectedParty)
      if (!party) throw new Error('Party not found')

      await generateLedgerPDF(party.name)

      await new Promise(resolve => setTimeout(resolve, 1500))

      setMessage({
        type: 'success',
        text: `Email sent successfully with Ledger attachment to ${email}!`
      })

      setTimeout(() => {
        handleReset()
      }, 3000)
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'Failed to send email. Please check your email configuration.'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setSelectedParty('')
    setEmail('')
    setSubject('Tax Invoice & Ledger Statement')
    setBody(
      'Dear Sir/Madam,\n\nPlease find attached:\n1) Tax Invoice\n2) Ledger Statement\n\nRegards,\n[Your Company Name]'
    )
    setMessage(null)
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Tally Prime - Custom Email Sender</h1>
        <p>Send emails with Ledger Statement PDFs directly from voucher screens</p>
      </div>

      <div className="voucher-section">
        <div className="voucher-info">
          <div className="voucher-field">
            <label>Voucher Type</label>
            <span>Sales Invoice</span>
          </div>
          <div className="voucher-field">
            <label>Voucher No.</label>
            <span>SI/2024-25/001234</span>
          </div>
          <div className="voucher-field">
            <label>Date</label>
            <span>{new Date().toLocaleDateString('en-GB')}</span>
          </div>
        </div>
      </div>

      <div className="shortcut-info">
        <span className="shortcut-key">Alt+B</span>
        <span className="shortcut-text">Press to open this email dialog from any voucher screen</span>
      </div>

      <div className="main-content">
        {message && (
          <div className={message.type === 'success' ? 'success-message' : 'error-message'}>
            <span>{message.type === 'success' ? '✓' : '✕'}</span>
            {message.text}
          </div>
        )}

        <form className="email-form" onSubmit={(e) => { e.preventDefault(); handleSendEmail(); }}>
          <div className="form-group">
            <label htmlFor="party">Select Party *</label>
            <select
              id="party"
              value={selectedParty}
              onChange={(e) => setSelectedParty(e.target.value)}
              disabled={isLoading}
            >
              <option value="">-- Select a Party Ledger --</option>
              {sampleParties.map(party => (
                <option key={party.id} value={party.id}>
                  {party.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@example.com"
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="subject">Subject</label>
            <input
              type="text"
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="body">Body</label>
            <textarea
              id="body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {selectedParty && (
            <div className="pdf-preview">
              <h3>📄 Attachment Preview</h3>
              <div className="pdf-info">
                <div>
                  <strong>File:</strong> Ledger_{sampleParties.find(p => p.id === selectedParty)?.name}.pdf
                </div>
                <div>
                  <strong>Type:</strong> Ledger Statement
                </div>
                <div>
                  <strong>Period:</strong> Financial Year {new Date().getFullYear()}-{new Date().getFullYear() + 1} to Date
                </div>
              </div>
            </div>
          )}

          <div className="button-group">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="loading-spinner"></span>
                  Sending...
                </>
              ) : (
                <>
                  ✉️ Send Email
                  <span className="shortcut-hint">(Alt+S)</span>
                </>
              )}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleReset}
              disabled={isLoading}
            >
              Cancel <span className="shortcut-hint">(Esc)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
