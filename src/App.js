import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Player from './components/Player';
import WebPlayer from './components/WebPlayer';
import Home from './pages/Home';
import Search from './pages/Search';
import Library from './pages/Library';
import PlaylistDetails from './pages/PlaylistDetails';

// Login component for unauthenticated users
const Login = () => {
  const { login } = useAuth();
  
  return (
    <div className="min-h-screen bg-spotify-dark flex items-center justify-center">
      <div className="text-center max-w-md mx-auto p-8">
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-spotify-green mb-4">Spotify</h1>
          <h2 className="text-3xl font-bold text-white mb-2">Welcome to Spotify Clone</h2>
          <p className="text-spotify-text">Connect your Spotify account to access your music library</p>
        </div>
        
        <button
          onClick={login}
          className="bg-spotify-green text-black font-bold py-4 px-8 rounded-full hover:bg-green-400 transition-colors text-lg"
        >
          Connect with Spotify
        </button>
        
        <div className="mt-8 text-sm text-spotify-text">
          <p>You'll be redirected to Spotify to authorize this app</p>
          <p className="mt-2">
            Ensure your Spotify Redirect URI includes:
            {typeof window !== 'undefined' && (
              <code> {window.location.origin}/callback</code>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

// Callback screen after Spotify redirects back with token in URL hash
const AuthCallback = () => {
  const navigate = useNavigate();
  React.useEffect(() => {
    // AuthProvider already processes the hash. Just clean up and go home.
    if (window.location.hash) {
      window.location.hash = '';
    }
    // small delay to allow context to update
    const id = setTimeout(() => navigate('/'), 100);
    return () => clearTimeout(id);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-spotify-dark flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spotify-green mx-auto mb-4"></div>
        <p className="text-spotify-text">Signing you in…</p>
      </div>
    </div>
  );
};

// Main app layout for authenticated users
const AppLayout = () => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playlist] = useState([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);

  const handlePlayTrack = (track) => {
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (playlist.length > 0) {
      const nextIndex = (currentTrackIndex + 1) % playlist.length;
      setCurrentTrackIndex(nextIndex);
      setCurrentTrack(playlist[nextIndex]);
    }
  };

  const handlePrevious = () => {
    if (playlist.length > 0) {
      const prevIndex = currentTrackIndex === 0 ? playlist.length - 1 : currentTrackIndex - 1;
      setCurrentTrackIndex(prevIndex);
      setCurrentTrack(playlist[prevIndex]);
    }
  };

  const handleSearch = (query) => {
    // This will be handled by the Search component
    console.log('Search query:', query);
  };

  return (
    <div className="flex h-screen bg-spotify-dark">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Mount Spotify Web Playback SDK */}
        <WebPlayer />
        {/* Header */}
        <Header onSearch={handleSearch} />
        
        {/* Page Content */}
        <div className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<Home onPlayTrack={handlePlayTrack} currentTrack={currentTrack} isPlaying={isPlaying} />} />
            <Route path="/callback" element={<AuthCallback />} />
            <Route path="/search" element={<Search onPlayTrack={handlePlayTrack} currentTrack={currentTrack} isPlaying={isPlaying} />} />
            <Route path="/library" element={<Library onPlayTrack={handlePlayTrack} currentTrack={currentTrack} isPlaying={isPlaying} />} />
            <Route path="/playlist/:playlistId" element={<PlaylistDetails onPlayTrack={handlePlayTrack} currentTrack={currentTrack} isPlaying={isPlaying} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        
        {/* Player */}
        <Player
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onPlayPause={handlePlayPause}
          onNext={handleNext}
          onPrevious={handlePrevious}
        />
      </div>
    </div>
  );
};

// Main App component
const App = () => {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
};

// App content that uses auth context
const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-spotify-dark flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spotify-green mx-auto mb-4"></div>
          <p className="text-spotify-text">Loading...</p>
        </div>
      </div>
    );
  }

  return isAuthenticated ? <AppLayout /> : <Login />;
};

export default App;
