import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './styles/theme.css';
import './styles/textures.css';
import Navbar from './components/Navbar';
import JournalHome from './pages/JournalHome';
import PostPage from './pages/PostPage';
import WishListPage from './pages/WishListPage';
import { firebaseInitError } from './shared/firebase';

function AppContent() {
    const [posts, setPosts] = useState([]);
    const [journalSettings, setJournalSettings] = useState({});
    const location = useLocation();
    const isStandaloneShare = location.pathname.startsWith('/share/');
    const hideJournalNavigation = isStandaloneShare || location.pathname !== '/';

    return (
        <div className="App">
            <Navbar posts={posts} hideArchive={hideJournalNavigation} wishListPublic={journalSettings.wishListPublic} />
            {firebaseInitError && (
                <div className="error-state">
                    <h3>Firebase configuration issue</h3>
                    <p>{String(firebaseInitError.message || firebaseInitError)}</p>
                </div>
            )}
            <Routes>
                <Route
                    path="/"
                    element={<JournalHome onPostsChange={setPosts} onSettingsChange={setJournalSettings} />}
                />
                <Route
                    path="/post/:id"
                    element={<PostPage />}
                />
                <Route
                    path="/share/:id"
                    element={<PostPage standalone />}
                />
                <Route path="/bucket-list" element={<WishListPage />} />
            </Routes>
        </div>
    );
}

function App() {
    return <Router><AppContent /></Router>;
}

export default App;
