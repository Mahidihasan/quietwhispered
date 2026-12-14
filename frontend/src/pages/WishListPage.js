import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { getPublicWishList } from '../shared/services/wishListService';

const WishListPage = () => {
  const [wishes, setWishes] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    getPublicWishList().then(data => setWishes(data.wishes || [])).catch(() => setError('This wish list is private right now.'));
  }, []);
  return <main className="wish-page">
    <Link className="wish-back-link" to="/" aria-label="Back to journal" title="Back to journal"><FiArrowLeft aria-hidden="true" /></Link>
    <header className="wish-page-heading"><span className="wish-eyebrow">A little collection of someday</span><h1>Bucket list</h1><p>Small wishes, saved for the days ahead.</p></header>
    {error ? <p className="wish-empty">{error}</p> : wishes.length ? <div className="wish-grid">{wishes.map(wish => { const isComplete = (wish.status || (wish.completed ? 'Complete' : 'Incomplete')) === 'Complete'; return <article className={`wish-card ${isComplete ? 'is-complete' : ''}`} key={wish.id}><span className="wish-icon" aria-hidden="true">{/^https:\/\//i.test(wish.icon || '') ? <img src={wish.icon} alt="" onError={(e) => { e.currentTarget.hidden = true; }} /> : (wish.icon || String.fromCharCode(0x2726))}</span><span className={`wish-status ${isComplete ? 'is-complete' : ''}`}>{isComplete ? 'Complete' : 'Incomplete'}</span><h2>{wish.title}</h2>{wish.description && <p>{wish.description}</p>}</article>; })}</div> : <p className="wish-empty">No wishes yet.</p>}
  </main>;
};

export default WishListPage;
