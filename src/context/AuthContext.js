// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { setAuthToken } from '../utils/spotifyAPI';

// ===============================
// 🔑 Spotify API Configuration
// ===============================
const SPOTIFY_CLIENT_ID = '66eb8b080fa6435fad1d39321bbe3294'; // Replace with your Client ID

// By default, we redirect to /callback
// Example: http://localhost:5173/callback or http://localhost:3000/callback
const DEFAULT_REDIRECT =
  typeof window !== 'undefined'
    ? `${window.location.origin}/callback`
    : 'http://localhost:3000/callback';

const REDIRECT_URI = DEFAULT_REDIRECT;

// Permissions (Scopes) you request from Spotify
 const SCOPES = [
   'user-read-private',
   'user-read-email',
   'playlist-read-private',
   'playlist-read-collaborative',
   'user-library-read',
   'user-top-read',
   'user-read-recently-played',
   // Full playback via Web Playback SDK
   'streaming',
   'user-read-playback-state',
   'user-modify-playback-state',
   'app-remote-control'
 ];

// Spotify Login URL
const SPOTIFY_AUTH_URL = `https://accounts.spotify.com/authorize?client_id=${SPOTIFY_CLIENT_ID}&response_type=token&redirect_uri=${encodeURIComponent(
  REDIRECT_URI
)}&scope=${SCOPES.join('%20')}`;

// ===============================
// 🟢 Auth Context
// ===============================
const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// ===============================
// 🟢 Auth Provider
// ===============================
export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [deviceId, setDeviceId] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🎯 Get token after Spotify login
  useEffect(() => {
    const hash = window.location.hash;
    let existingToken = window.localStorage.getItem('spotify_token');

    if (!existingToken && hash) {
      const params = new URLSearchParams(hash.substring(1));
      existingToken = params.get('access_token');
      if (existingToken) {
        window.localStorage.setItem('spotify_token', existingToken);
      }
      window.location.hash = '';
    }

    setToken(existingToken);
    setAuthToken(existingToken);
    setLoading(false);
  }, []);

  // 🎯 Fetch user profile after login
  const fetchUserProfile = React.useCallback(async () => {
    if (!token) return;
    try {
      const response = await fetch('https://api.spotify.com/v1/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (error) {
      console.error('❌ Error fetching user profile:', error);
    }
  }, [token]);

  useEffect(() => {
    setAuthToken(token);
    if (token) {
      fetchUserProfile();
    }
  }, [token, fetchUserProfile]);

  // 🎯 Login and Logout functions
  const login = () => {
    window.location.href = SPOTIFY_AUTH_URL;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setDeviceId(null);
    window.localStorage.removeItem('spotify_token');
  };

  // 🎯 Value passed to context
  const canStream = !!(user && user.product === 'premium');

  const value = React.useMemo(
    () => ({
      token,
      user,
      loading,
      login,
      logout,
      isAuthenticated: !!token,
      deviceId,
      setDeviceId,
      canStream,
    }),
    [token, user, loading, deviceId, canStream]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

AuthProvider.propTypes = {
  children: PropTypes.node,
};
