import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { FiArrowLeft, FiCopy, FiInbox, FiTrash2 } from 'react-icons/fi';
import { getPublicMediaSettings, saveMediaSettings } from '../shared/services/mediaSettingsService';
import { deleteInboxLetter, getInboxLetters } from '../shared/services/inboxService';

const PUBLIC_JOURNAL_URL = (process.env.REACT_APP_PUBLIC_SITE_URL || 'https://quietwhispered.vercel.app').replace(/\/$/, '');

export default function AdminInbox() {
  const navigate = useNavigate();
  const [enabled, setEnabled] = useState(false);
  const [letters, setLetters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadInbox = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [settings, storedLetters] = await Promise.all([getPublicMediaSettings(), getInboxLetters()]);
      setEnabled(Boolean(settings.inboxEnabled));
      setLetters(storedLetters);
    } catch (loadError) {
      console.error('Error loading inbox:', loadError);
      setError(loadError.message || 'Could not load the inbox.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadInbox(); }, [loadInbox]);

  const handleVisibilityChange = async (nextEnabled) => {
    setSaving(true);
    setError('');
    try {
      await saveMediaSettings({ inboxEnabled: nextEnabled });
      setEnabled(nextEnabled);
    } catch (saveError) {
      setError(saveError.message || 'Could not update inbox settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (letter) => {
    if (!window.confirm('Delete this letter?')) return;
    try {
      await deleteInboxLetter(letter.id);
      setLetters((current) => current.filter((item) => item.id !== letter.id));
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete this letter.');
    }
  };

  const shareUrl = `${PUBLIC_JOURNAL_URL}/write`;

  return <main className="admin-dashboard admin-inbox-page">
    <header className="admin-hero">
      <div className="admin-hero-left"><h1>Letter Inbox</h1><p className="admin-hero-subtitle">Private notes from your readers</p></div>
      <div className="admin-hero-actions"><div className="admin-hero-actions-inner"><button type="button" className="btn-secondary" onClick={() => navigate('/dashboard')}><FiArrowLeft aria-hidden="true" /> <span className="btn-label">Dashboard</span></button></div></div>
    </header>

    {error && <div className="error-message" role="alert"><p>{error}</p></div>}

    <section className="admin-panel inbox-admin">
      <div className="panel-header"><h2><FiInbox aria-hidden="true" /> Inbox settings</h2><span className="panel-note">{letters.length} {letters.length === 1 ? 'letter' : 'letters'}</span></div>
      <label className="wish-public-toggle"><input type="checkbox" checked={enabled} onChange={(event) => handleVisibilityChange(event.target.checked)} disabled={saving || loading} /> Open the public letter inbox</label>
      <p className="wish-admin-note">When closed, the public page cannot accept letters. Share this link while the inbox is open:</p>
      <div className="inbox-share-row"><code>{shareUrl}</code><button type="button" className="btn-secondary" onClick={() => navigator.clipboard?.writeText(shareUrl)}><FiCopy aria-hidden="true" /> Copy link</button></div>

      <div className="inbox-section-heading"><h2>Received letters</h2><button type="button" className="btn-secondary" onClick={loadInbox} disabled={loading}>{loading ? 'Refreshing...' : 'Refresh'}</button></div>
      {loading ? <p className="wish-admin-note">Loading letters...</p> : letters.length ? <div className="inbox-letter-list">{letters.map((letter) => <article className="inbox-letter" key={letter.id}><p>{letter.message}</p><small>{letter.createdAt ? format(letter.createdAt, 'PPpp') : 'Just received'}</small><button type="button" className="post-action-btn delete" onClick={() => handleDelete(letter)} aria-label="Delete letter"><FiTrash2 /></button></article>)}</div> : <p className="wish-admin-note">No letters yet.</p>}
    </section>
  </main>;
}
