import React from 'react';
import { useAuth } from '../context/AuthContext';
import { spotifyAPI } from '../utils/spotifyAPI';

const Track = ({ track, onPlay, isPlaying, isCurrentTrack }) => {
  const { deviceId, canStream } = useAuth();

  const handlePlay = async () => {
    if (canStream && deviceId && track.uri) {
      try {
        await spotifyAPI.transferPlayback([deviceId], true);
        await spotifyAPI.playUris([track.uri]);
        return;
      } catch (e) {
        // fall back to preview
      }
    }
    if (onPlay) onPlay(track);
  };

  const formatDuration = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={`flex items-center space-x-4 p-3 rounded-md hover:bg-spotify-lightgray transition-colors cursor-pointer group ${
        isCurrentTrack ? 'bg-spotify-lightgray' : ''
      }`}
      onClick={handlePlay}
    >
      {/* Track Number / Play Button */}
      <div className="w-6 text-center">
        {isCurrentTrack && isPlaying ? (
          <span className="text-spotify-green">♪</span>
        ) : (
          <span className="text-spotify-text group-hover:hidden">
            {track.track_number || '•'}
          </span>
        )}
        <button
          className="hidden group-hover:block text-white hover:text-spotify-green transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            handlePlay();
          }}
        >
          {isCurrentTrack && isPlaying ? '⏸️' : '▶️'}
        </button>
      </div>

      {/* Album Art */}
      <div className="w-12 h-12 flex-shrink-0">
        {track.album?.images?.[0] ? (
          <img
            src={track.album.images[0].url}
            alt={track.album.name}
            className="w-full h-full rounded"
          />
        ) : (
          <div className="w-full h-full bg-spotify-gray rounded flex items-center justify-center">
            <span className="text-lg">🎵</span>
          </div>
        )}
      </div>

      {/* Track Info */}
      <div className="flex-1 min-w-0">
        <p className={`font-medium truncate ${
          isCurrentTrack ? 'text-spotify-green' : 'text-white'
        }`}>
          {track.name}
        </p>
        <p className="text-spotify-text text-sm truncate">
          {track.artists?.map(artist => artist.name).join(', ')}
        </p>
      </div>

      {/* Album */}
      <div className="hidden md:block w-1/4 min-w-0">
        <p className="text-spotify-text text-sm truncate">
          {track.album?.name}
        </p>
      </div>

      {/* Duration */}
      <div className="w-12 text-right">
        <p className="text-spotify-text text-sm">
          {formatDuration(track.duration_ms)}
        </p>
      </div>
    </div>
  );
};

export default Track;
