import React, { useEffect, useState } from 'react';
import { FiSend } from 'react-icons/fi';
import { submitLetter } from '../shared/services/letterService';
import { getPublicMediaSettings } from '../shared/services/mediaSettingsService';

const countWords = (value) => value.trim() ? value.trim().split(/\s+/).length : 0;

export default function WriteLetterPage() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [enabled, setEnabled] = useState(null);

  useEffect(() => {
    getPublicMediaSettings(true).then((settings) => setEnabled(Boolean(settings.inboxEnabled))).catch(() => setEnabled(false));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    try {
      await submitLetter(message);
      setMessage('');
      setStatus('Letter sent successfully.');
    } catch (error) {
      setStatus(error.message || 'Your letter could not be sent.');
    } finally {
      setBusy(false);
    }
  };

  return <main className="letter-page">
    <section className="letter-card">
      <h1>Write anonymously</h1>
      <p className="letter-intro">Send a private letter without adding your name.</p>
      {enabled === null ? <p className="letter-closed" role="status">Checking whether letters are being accepted...</p> : !enabled ? <p className="letter-closed" role="status">The letter box is resting for now.</p> : <form onSubmit={handleSubmit}>
        <div className="letter-paper">
          <textarea id="letter-message" aria-label="Write your anonymous letter" value={message} onChange={(event) => { if (countWords(event.target.value) <= 250) setMessage(event.target.value); }} maxLength={5000} minLength={1} required rows={10} placeholder="Write whatever is on your heart..." disabled={busy} />
        </div>
        <div className="letter-form-footer"><span>{countWords(message)} / 250 words</span><button className="letter-send-button" type="submit" aria-label="Send letter" title="Send letter" disabled={busy || !message.trim()}><FiSend aria-hidden="true" /><span>Send</span></button></div>
      </form>}
      <p className="letter-status" role="status">{status}</p>
    </section>
  </main>;
}
