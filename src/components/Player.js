import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { spotifyAPI } from '../utils/spotifyAPI';

const Player = ({ currentTrack, isPlaying, onPlayPause, onNext, onPrevious }) => {
  const audioRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const { deviceId, canStream } = useAuth();

  useEffect(() => {
    if (!currentTrack) return;
    if (canStream && deviceId && currentTrack.uri) {
      // Let Spotify handle playback; do not auto-play preview
      return;
    }
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play();
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrack, canStream, deviceId]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newTime = (clickX / rect.width) * duration;
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!currentTrack) {
    return (
      <div className="h-20 bg-spotify-lightgray border-t border-spotify-gray flex items-center justify-center">
        <p className="text-spotify-text">No track selected</p>
      </div>
    );
  }

  return (
    <div className="h-20 bg-spotify-lightgray border-t border-spotify-gray flex items-center px-6">
      {/* Track Info */}
      <div className="flex items-center space-x-4 w-1/4">
        {currentTrack.album?.images?.[0] ? (
          <img
            src={currentTrack.album.images[0].url}
            alt={currentTrack.album.name}
            className="w-14 h-14 rounded"
          />
        ) : (
          <div className="w-14 h-14 bg-spotify-gray rounded flex items-center justify-center">
            <span className="text-2xl">🎵</span>
          </div>
        )}
        <div className="min-w-0">
          <p className="text-white font-medium truncate">
            {currentTrack.name}
          </p>
          <p className="text-spotify-text text-sm truncate">
            {currentTrack.artists?.map(artist => artist.name).join(', ')}
          </p>
        </div>
      </div>

      {/* Player Controls */}
      <div className="flex-1 flex flex-col items-center space-y-2">
        {/* Control Buttons */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onPrevious}
            className="text-spotify-text hover:text-white transition-colors"
          >
            ⏮️
          </button>
          <button
            onClick={async () => {
              if (canStream && deviceId) {
                try {
                  if (isPlaying) await spotifyAPI.pause();
                  else if (currentTrack?.uri) await spotifyAPI.playUris([currentTrack.uri]);
                } catch {}
              } else {
                onPlayPause();
              }
            }}
            className="bg-white text-black w-8 h-8 rounded-full flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? '⏸️' : '▶️'}
          </button>
          <button
            onClick={async () => {
              if (canStream && deviceId) {
                try { await spotifyAPI.next(); } catch {}
              } else {
                onNext();
              }
            }}
            className="text-spotify-text hover:text-white transition-colors"
          >
            ⏭️
          </button>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center space-x-2 w-full max-w-md">
          <span className="text-spotify-text text-xs">
            {formatTime(currentTime)}
          </span>
          <div
            className="flex-1 h-1 bg-spotify-gray rounded-full cursor-pointer"
            onClick={handleSeek}
          >
            <div
              className="h-full bg-white rounded-full transition-all"
              style={{ width: `${(currentTime / duration) * 100}%` }}
            />
          </div>
          <span className="text-spotify-text text-xs">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Volume Control */}
      <div className="w-1/4 flex items-center justify-end space-x-2">
        <span className="text-spotify-text">🔊</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-20"
        />
      </div>

      {/* Audio Element */}
      {!canStream && currentTrack.preview_url && (
        <audio
          ref={audioRef}
          src={currentTrack.preview_url}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={onNext}
        />
      )}
    </div>
  );
};

export default Player;
