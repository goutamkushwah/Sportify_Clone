import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { spotifyAPI, setAuthToken } from '../utils/spotifyAPI';
import Track from '../components/Track';

const PlaylistDetails = ({ onPlayTrack, currentTrack, isPlaying }) => {
  const { playlistId } = useParams();
  const { token } = useAuth();
  const [playlist, setPlaylist] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPlaylistDetails = React.useCallback(async () => {
    try {
      setLoading(true);
      const playlistResponse = await spotifyAPI.get(`/playlists/${playlistId}`);
      setPlaylist(playlistResponse.data);
      const tracksResponse = await spotifyAPI.getPlaylistTracks(playlistId);
      setTracks(tracksResponse.data.items.map(item => item.track).filter(track => track));
    } catch (error) {
      console.error('Error fetching playlist details:', error);
    } finally {
      setLoading(false);
    }
  }, [playlistId]);

  useEffect(() => {
    if (token && playlistId) {
      setAuthToken(token);
      fetchPlaylistDetails();
    }
  }, [token, playlistId, fetchPlaylistDetails]);

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      onPlayTrack(tracks[0]);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 bg-spotify-dark p-8">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spotify-green mx-auto mb-4"></div>
            <p className="text-spotify-text">Loading playlist...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="flex-1 bg-spotify-dark p-8">
        <div className="text-center py-8">
          <h2 className="text-white text-2xl font-bold mb-2">Playlist not found</h2>
          <p className="text-spotify-text">The playlist you're looking for doesn't exist or you don't have access to it.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-spotify-dark overflow-y-auto">
      {/* Playlist Header */}
      <div className="bg-gradient-to-b from-spotify-green to-spotify-dark p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end space-x-6">
            {/* Playlist Cover */}
            <div className="w-48 h-48 flex-shrink-0">
              {playlist.images && playlist.images[0] ? (
                <img
                  src={playlist.images[0].url}
                  alt={playlist.name}
                  className="w-full h-full rounded-lg shadow-2xl"
                />
              ) : (
                <div className="w-full h-full bg-spotify-lightgray rounded-lg flex items-center justify-center shadow-2xl">
                  <span className="text-6xl">📚</span>
                </div>
              )}
            </div>

            {/* Playlist Info */}
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium mb-2">
                {playlist.public ? 'Public Playlist' : 'Private Playlist'}
              </p>
              <h1 className="text-white text-4xl md:text-6xl font-bold mb-4 truncate">
                {playlist.name}
              </h1>
              {playlist.description && (
                <p className="text-white text-lg mb-4 line-clamp-2">
                  {playlist.description}
                </p>
              )}
              <div className="flex items-center space-x-2 text-spotify-text text-sm">
                <span className="font-medium">{playlist.owner?.display_name}</span>
                <span>•</span>
                <span>{playlist.followers?.total?.toLocaleString() || 0} likes</span>
                <span>•</span>
                <span>{tracks.length} songs</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Playlist Controls */}
      <div className="bg-spotify-dark bg-opacity-80 backdrop-blur-sm p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <button
              onClick={handlePlayAll}
              className="bg-spotify-green text-black w-14 h-14 rounded-full flex items-center justify-center hover:scale-105 transition-transform"
            >
              ▶️
            </button>
            <button className="text-spotify-text hover:text-white transition-colors">
              ❤️
            </button>
            <button className="text-spotify-text hover:text-white transition-colors">
              ⋯
            </button>
          </div>
        </div>
      </div>

      {/* Track List */}
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {tracks.length > 0 ? (
            <div className="bg-spotify-lightgray rounded-lg p-4">
              {/* Track List Header */}
              <div className="grid grid-cols-12 gap-4 px-4 py-2 text-spotify-text text-sm font-medium border-b border-spotify-gray mb-4">
                <div className="col-span-1">#</div>
                <div className="col-span-5">Title</div>
                <div className="col-span-4 hidden md:block">Album</div>
                <div className="col-span-2 text-right">Duration</div>
              </div>

              {/* Tracks */}
              <div className="space-y-2">
                {tracks.map((track, index) => (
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
                <span className="text-4xl">🎵</span>
              </div>
              <h3 className="text-white text-xl font-bold mb-2">No tracks in this playlist</h3>
              <p className="text-spotify-text">Add some songs to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlaylistDetails;
