import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../context/AuthContext';
import { spotifyAPI, setAuthToken } from '../utils/spotifyAPI';
import { useNavigate } from 'react-router-dom';
import Playlist from '../components/Playlist';
import Track from '../components/Track';

const Library = ({ onPlayTrack, currentTrack, isPlaying }) => {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState([]);
  const [likedSongs, setLikedSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('playlists');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      fetchLibraryData();
    }
  }, [token]);

  const fetchLibraryData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch user playlists
      const playlistsResponse = await spotifyAPI.getUserPlaylists();
      setPlaylists(playlistsResponse.data.items);

      // Fetch liked songs (saved tracks)
      try {
        const likedResponse = await spotifyAPI.get('/me/tracks?limit=50');
        setLikedSongs(likedResponse.data.items.map(item => item.track));
      } catch (error) {
        console.log('Liked songs not available:', error);
      }

    } catch (error) {
      console.error('Error fetching library data:', error);
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        setError('Session expired or insufficient permissions. Please reconnect to Spotify.');
      } else {
        setError('Unable to load your library right now.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePlaylistClick = (playlist) => {
    navigate(`/playlist/${playlist.id}`);
  };

  const tabs = [
    { id: 'playlists', label: 'Playlists', count: playlists.length },
    { id: 'liked', label: 'Liked Songs', count: likedSongs.length },
    { id: 'artists', label: 'Artists', count: 0 },
    { id: 'albums', label: 'Albums', count: 0 }
  ];

  if (loading) {
    return (
      <div className="flex-1 bg-spotify-dark p-8">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spotify-green mx-auto mb-4"></div>
            <p className="text-spotify-text">Loading your library...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-spotify-dark p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Your Library</h1>
          <p className="text-spotify-text">
            Your personal music collection
          </p>
        </div>

        {/* Error / Reconnect */}
        {error && (
          <div className="mb-6 p-4 rounded-md bg-red-500/10 border border-red-500 text-red-400">
            <div className="flex items-center justify-between">
              <span>{error}</span>
              <button onClick={login} className="ml-4 bg-spotify-green text-black font-semibold py-1 px-3 rounded-full">
                Reconnect
              </button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex space-x-8 mb-6 border-b border-spotify-lightgray">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-2 font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-white border-b-2 border-white'
                  : 'text-spotify-text hover:text-white'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Content */}
        <div>
          {activeTab === 'playlists' && (
            <div>
              {playlists.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                  {playlists.map((playlist) => (
                    <Playlist
                      key={playlist.id}
                      playlist={playlist}
                      onClick={handlePlaylistClick}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-24 h-24 bg-spotify-lightgray rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="text-4xl">📚</span>
                  </div>
                  <h3 className="text-white text-xl font-bold mb-2">Create your first playlist</h3>
                  <p className="text-spotify-text mb-4">It's easy, we'll help you</p>
                  <button className="bg-white text-black font-medium py-2 px-6 rounded-full hover:scale-105 transition-transform">
                    Create playlist
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'liked' && (
            <div>
              {likedSongs.length > 0 ? (
                <div className="bg-spotify-lightgray rounded-lg p-4">
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">❤️</span>
                    </div>
                    <div>
                      <h2 className="text-white text-2xl font-bold">Liked Songs</h2>
                      <p className="text-spotify-text">{likedSongs.length} songs</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {likedSongs.map((track) => (
                      <Track
                        key={track.id}
                        track={track}
                        onPlay={onPlayTrack}
                        isPlaying={currentTrack?.id === track.id && isPlaying}
                        isCurrentTrack={currentTrack?.id === track.id}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-24 h-24 bg-spotify-lightgray rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="text-4xl">❤️</span>
                  </div>
                  <h3 className="text-white text-xl font-bold mb-2">Songs you like will appear here</h3>
                  <p className="text-spotify-text mb-4">Save songs by tapping the heart icon</p>
                  <button className="bg-white text-black font-medium py-2 px-6 rounded-full hover:scale-105 transition-transform">
                    Find something you like
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'artists' && (
            <div className="text-center py-8">
              <div className="w-24 h-24 bg-spotify-lightgray rounded-lg flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">👤</span>
              </div>
              <h3 className="text-white text-xl font-bold mb-2">Follow artists you love</h3>
              <p className="text-spotify-text mb-4">Keep up with their latest releases</p>
              <button className="bg-white text-black font-medium py-2 px-6 rounded-full hover:scale-105 transition-transform">
                Browse artists
              </button>
            </div>
          )}

          {activeTab === 'albums' && (
            <div className="text-center py-8">
              <div className="w-24 h-24 bg-spotify-lightgray rounded-lg flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">💿</span>
              </div>
              <h3 className="text-white text-xl font-bold mb-2">Save albums you love</h3>
              <p className="text-spotify-text mb-4">Albums you save will appear here</p>
              <button className="bg-white text-black font-medium py-2 px-6 rounded-full hover:scale-105 transition-transform">
                Browse albums
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Library;

Library.propTypes = {
  onPlayTrack: PropTypes.func,
  currentTrack: PropTypes.object,
  isPlaying: PropTypes.bool
};
