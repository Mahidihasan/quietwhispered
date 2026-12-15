import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiX } from 'react-icons/fi';
import { getPublicWishList } from '../shared/services/wishListService';

const WishListPage = () => {
  const [wishes, setWishes] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedWish, setSelectedWish] = useState(null);
  useEffect(() => {
    getPublicWishList()
      .then(data => setWishes(data.wishes || []))
      .catch(() => setError('This wish list is private right now.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedWish) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSelectedWish(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [selectedWish]);

  const renderWishIcon = (wish) => /^https:\/\//i.test(wish.icon || '')
    ? <img src={wish.icon} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />
    : (wish.icon || String.fromCharCode(0x2726));

  const renderWishCard = (wish, expanded = false) => {
    const isComplete = (wish.status || (wish.completed ? 'Complete' : 'Incomplete')) === 'Complete';
    return <article className={`wish-card ${isComplete ? 'is-complete' : ''} ${expanded ? 'wish-card-expanded' : ''}`}>
      <div className="wish-card-meta">
        <span className="wish-icon" aria-hidden="true">{renderWishIcon(wish)}</span>
        <span className={`wish-status ${isComplete ? 'is-complete' : ''}`}>{isComplete ? 'Complete' : 'Incomplete'}</span>
      </div>
      <h2>{wish.title}</h2>
      {wish.description && <p>{wish.description}</p>}
    </article>;
  };

  return <main className="wish-page">
    <Link className="wish-back-link" to="/" aria-label="Back to journal" title="Back to journal"><FiArrowLeft aria-hidden="true" /></Link>
    <header className="wish-page-heading"><span className="wish-eyebrow">A little collection of someday</span><h1>Bucket list</h1><p>Small wishes, saved for the days ahead.</p></header>
    {loading ? <p className="wish-empty" role="status">Loading wishes…</p> : error ? <p className="wish-empty">{error}</p> : wishes.length ? <div className="wish-grid">{wishes.map(wish => <button className="wish-card-button" key={wish.id} type="button" onClick={() => setSelectedWish(wish)} aria-label={`Read wish: ${wish.title}`} aria-haspopup="dialog">{renderWishCard(wish)}</button>)}</div> : <p className="wish-empty">No wishes yet.</p>}
    {selectedWish && <div className="wish-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedWish(null); }}>
      <section className="wish-overlay-panel" role="dialog" aria-modal="true" aria-label={selectedWish.title}>
        <button className="wish-overlay-close" type="button" onClick={() => setSelectedWish(null)} aria-label="Close wish"><FiX aria-hidden="true" /></button>
        {renderWishCard(selectedWish, true)}
      </section>
    </div>}
  </main>;
};

export default WishListPage;
