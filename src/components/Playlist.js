/* eslint-disable react/prop-types */
import React from 'react';
import PropTypes from 'prop-types';

const Playlist = ({ playlist, onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick(playlist);
    }
  };
  
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleClick();
    }
  };

  return (
    <button
      type="button"
      className="bg-spotify-lightgray p-4 rounded-lg hover:bg-spotify-gray transition-colors cursor-pointer group text-left w-full"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {/* Playlist Cover */}
      <div className="relative mb-4">
        {playlist?.images?.[0] ? (
          <img
            src={playlist?.images?.[0]?.url}
            alt={playlist?.name || 'Playlist cover'}
            className="w-full aspect-square rounded-lg shadow-lg"
          />
        ) : (
          <div className="w-full aspect-square bg-spotify-gray rounded-lg flex items-center justify-center">
            <span className="text-4xl">📚</span>
          </div>
        )}
        
        {/* Play Button Overlay */}
        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <span aria-hidden="true" className="bg-spotify-green text-black w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform">
            ▶️
          </span>
        </div>
      </div>

      {/* Playlist Info */}
      <div className="min-w-0">
        <h3 className="text-white font-bold text-lg truncate mb-1">
          {playlist?.name || 'Playlist'}
        </h3>
        <p className="text-spotify-text text-sm">
          {playlist?.description || `${playlist?.tracks?.total || 0} songs`}
        </p>
        {playlist?.owner && (
          <p className="text-spotify-text text-xs mt-1">
            By {playlist?.owner?.display_name || 'Unknown'}
          </p>
        )}
      </div>
    </button>
  );
};

Playlist.propTypes = {
  playlist: PropTypes.shape({
    images: PropTypes.arrayOf(
      PropTypes.shape({
        url: PropTypes.string
      })
    ),
    name: PropTypes.string,
    description: PropTypes.string,
    tracks: PropTypes.shape({
      total: PropTypes.number
    }),
    owner: PropTypes.shape({
      display_name: PropTypes.string
    })
  }).isRequired,
  onClick: PropTypes.func
};

export default Playlist;
