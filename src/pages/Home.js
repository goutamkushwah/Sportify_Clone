import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../context/AuthContext';
import { spotifyAPI, setAuthToken } from '../utils/spotifyAPI';
import { useNavigate } from 'react-router-dom';
import Playlist from '../components/Playlist';
import Track from '../components/Track';

const Home = ({ onPlayTrack, currentTrack, isPlaying }) => {
  const { token, user, login } = useAuth();
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [topTracks, setTopTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      fetchHomeData();
    }
  }, [token]);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch user playlists
      const playlistsResponse = await spotifyAPI.getUserPlaylists();
      setPlaylists(playlistsResponse.data.items);

      // Fetch recently played tracks
      try {
        const recentlyResponse = await spotifyAPI.getRecentlyPlayed();
        setRecentlyPlayed(recentlyResponse.data.items.map(item => item.track));
      } catch (error) {
        console.log('Recently played not available:', error);
      }

      // Fetch top tracks
      try {
        const topTracksResponse = await spotifyAPI.getTopTracks();
        setTopTracks(topTracksResponse.data.items);
      } catch (error) {
        console.log('Top tracks not available:', error);
      }

    } catch (error) {
      console.error('Error fetching home data:', error);
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        setError('Session expired or insufficient permissions. Please reconnect to Spotify.');
      } else {
        setError('Unable to load your content right now.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePlaylistClick = (playlist) => {
    navigate(`/playlist/${playlist.id}`);
  };

  if (loading) {
    return (
      <div className="flex-1 bg-spotify-dark p-8">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spotify-green mx-auto mb-4"></div>
            <p className="text-spotify-text">Loading your music...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-spotify-dark p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            {(() => {
              const hour = new Date().getHours();
              const greeting = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
              return `Good ${greeting}`;
            })()}
          </h1>
          <p className="text-spotify-text">
            Welcome back, {user?.display_name || 'User'}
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

        {/* Recently Played */}
        {recentlyPlayed.length > 0 && (
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">Recently Played</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {recentlyPlayed.slice(0, 6).map((track, index) => (
                <div key={`${track.id}-${index}`} className="bg-spotify-lightgray p-4 rounded-lg hover:bg-spotify-gray transition-colors cursor-pointer group">
                  <div className="relative mb-4">
                    {track.album?.images?.[0] ? (
                      <img
                        src={track.album.images[0].url}
                        alt={track.album.name}
                        className="w-full aspect-square rounded-lg shadow-lg"
                      />
                    ) : (
                      <div className="w-full aspect-square bg-spotify-gray rounded-lg flex items-center justify-center">
                        <span className="text-4xl">🎵</span>
                      </div>
                    )}
                    <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => onPlayTrack(track)}
                        className="bg-spotify-green text-black w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                      >
                        ▶️
                      </button>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-white font-bold text-sm truncate mb-1">
                      {track.name}
                    </h3>
                    <p className="text-spotify-text text-xs truncate">
                      {track.artists?.map(artist => artist.name).join(', ')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Made For You Playlists */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Made For You</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {playlists.slice(0, 6).map((playlist) => (
              <Playlist
                key={playlist.id}
                playlist={playlist}
                onClick={handlePlaylistClick}
              />
            ))}
          </div>
        </section>

        {/* Top Tracks */}
        {topTracks.length > 0 && (
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">Your Top Tracks</h2>
            <div className="bg-spotify-lightgray rounded-lg p-4">
              {topTracks.slice(0, 10).map((track, index) => (
                <Track
                  key={track.id}
                  track={track}
                  onPlay={onPlayTrack}
                  isPlaying={currentTrack?.id === track.id && isPlaying}
                  isCurrentTrack={currentTrack?.id === track.id}
                />
              ))}
            </div>
          </section>
        )}

        {/* Your Playlists */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Your Playlists</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {playlists.map((playlist) => (
              <Playlist
                key={playlist.id}
                playlist={playlist}
                onClick={handlePlaylistClick}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;

Home.propTypes = {
  onPlayTrack: PropTypes.func,
  currentTrack: PropTypes.object,
  isPlaying: PropTypes.bool
};
