import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Header = ({ onSearch }) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch && searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  return (
    <header className="bg-spotify-gray bg-opacity-80 backdrop-blur-sm px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Search Bar */}
        <div className="flex-1 max-w-md">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Search for songs, artists, or albums..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white text-black px-4 py-2 pl-10 rounded-full focus:outline-none focus:ring-2 focus:ring-spotify-green"
            />
            <button
              type="submit"
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              🔍
            </button>
          </form>
        </div>

        {/* User Info */}
        {user && (
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-white font-medium">
                {user.display_name || user.id}
              </p>
              <p className="text-spotify-text text-sm">
                {user.followers?.total || 0} followers
              </p>
            </div>
            {user.images && user.images[0] ? (
              <img
                src={user.images[0].url}
                alt={user.display_name}
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <div className="w-10 h-10 bg-spotify-lightgray rounded-full flex items-center justify-center">
                <span className="text-sm font-bold">
                  {user.display_name?.charAt(0) || 'U'}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
