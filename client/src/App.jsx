import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { supabase } from './supabase';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Quiz from './pages/Quiz';
import Results from './pages/Results';
import Games from './pages/Games';
import Profile from './pages/Profile';
import DevGames from './pages/DevGames';
import DrawingHome from './pages/DrawingHome';
import DrawingCanvas from './pages/DrawingCanvas';
import MyDrawings from './pages/MyDrawings';
import FlashCards from './pages/FlashCards';

export default function App() {
  // user = null (logged out) | undefined (loading) | { id, email, username, grade }
  const [user, setUser] = useState(undefined);
  const navigate = useNavigate();

  useEffect(() => {
    // Check existing session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        loadProfile(session.user);
      } else {
        setUser(null);
      }
    });

    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        loadProfile(session.user);
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadProfile(authUser) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('username, grade, display_name')
      .eq('id', authUser.id)
      .single();

    if (profile) {
      setUser({
        id: authUser.id,
        email: authUser.email,
        username: profile.username,
        grade: profile.grade,
        displayName: profile.display_name,
      });
    } else {
      // Profile not yet created (race condition on first signup)
      setUser({ id: authUser.id, email: authUser.email, username: authUser.email, grade: 1 });
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    navigate('/login');
  };

  if (user === undefined) {
    return <div className="app-container"><div className="card text-center"><h2>Loading...</h2></div></div>;
  }

  return (
    <div className="app-container">
      {user && (
        <div className="nav-bar">
          <span className="user-info" onClick={() => navigate('/profile')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>
            Hi, {user.username}! (Grade {user.grade})
          </span>
          <button className="btn btn-warning" onClick={handleLogout}>Logout</button>
        </div>
      )}
      <Routes>
        <Route path="/login"    element={!user ? <Login    setUser={setUser} /> : <Navigate to="/" />} />
        <Route path="/register" element={!user ? <Register setUser={setUser} /> : <Navigate to="/" />} />
        <Route path="/"         element={user ? <Home user={user} /> : <Navigate to="/login" />} />
        <Route path="/quiz"     element={user ? <Quiz user={user} /> : <Navigate to="/login" />} />
        <Route path="/results"  element={user ? <Results user={user} /> : <Navigate to="/login" />} />
        <Route path="/games"    element={user ? <Games user={user} /> : <Navigate to="/login" />} />
        <Route path="/profile"  element={user ? <Profile user={user} /> : <Navigate to="/login" />} />
        <Route path="/drawing"               element={user ? <DrawingHome /> : <Navigate to="/login" />} />
        <Route path="/drawing/canvas"        element={user ? <DrawingCanvas user={user} /> : <Navigate to="/login" />} />
        <Route path="/drawing/my-drawings"   element={user ? <MyDrawings user={user} /> : <Navigate to="/login" />} />
        <Route path="/dev-games"             element={<DevGames />} />
        <Route path="/flashcards"            element={user ? <FlashCards user={user} /> : <Navigate to="/login" />} />
      </Routes>
    </div>
  );
}
