import React, { useState } from 'react';
import { FiSend } from 'react-icons/fi';
import { submitLetter } from '../shared/services/letterService';
import { getPublicMediaSettings } from '../shared/services/mediaSettingsService';

export default function WriteLetterPage() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [enabled, setEnabled] = useState(null);

  React.useEffect(() => {
    getPublicMediaSettings(true).then((settings) => setEnabled(Boolean(settings.inboxEnabled))).catch(() => setEnabled(false));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    try {
      await submitLetter(message);
      setMessage('');
      setStatus('Your letter has been sent. Thank you for writing.');
    } catch (error) {
      setStatus(error.message || 'Your letter could not be sent.');
    } finally {
      setBusy(false);
    }
  };

  return <main className="letter-page">
    <section className="letter-card">
      <span className="letter-eyebrow">A quiet place to write</span>
      <h1>Write a letter</h1>
      <p>Your note will be delivered privately to the journal owner.</p>
      {enabled === null ? <p role="status">Checking whether letters are being accepted…</p> : !enabled ? <p role="status">The letter inbox is closed right now.</p> : <form onSubmit={handleSubmit}>
        <label htmlFor="letter-message">Your letter</label>
        <textarea id="letter-message" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={3000} minLength={1} required rows={12} placeholder="Write your thoughts here…" />
        <div className="letter-form-footer"><span>{message.length}/3000</span><button type="submit" disabled={busy || !message.trim()}><FiSend aria-hidden="true" /> {busy ? 'Sending…' : 'Send letter'}</button></div>
      </form>}
      <p className="letter-status" role="status">{status}</p>
    </section>
  </main>;
}
