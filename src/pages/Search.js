import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { spotifyAPI, setAuthToken } from '../utils/spotifyAPI';
import Track from '../components/Track';
import Playlist from '../components/Playlist';

const Search = ({ onPlayTrack, currentTrack, isPlaying }) => {
  const { token } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({
    tracks: [],
    artists: [],
    albums: [],
    playlists: []
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('tracks');

  useEffect(() => {
    if (token) {
      setAuthToken(token);
    }
  }, [token]);

  const handleSearch = async (query) => {
    if (!query.trim()) return;
    
    setLoading(true);
    try {
      const response = await spotifyAPI.search(query);
      setSearchResults({
        tracks: response.data.tracks?.items || [],
        artists: response.data.artists?.items || [],
        albums: response.data.albums?.items || [],
        playlists: response.data.playlists?.items || []
      });
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    // Debounce search
    const timeoutId = setTimeout(() => {
      if (query.trim()) {
        handleSearch(query);
      } else {
        setSearchResults({ tracks: [], artists: [], albums: [], playlists: [] });
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  };

  const tabs = [
    { id: 'tracks', label: 'Songs', count: searchResults.tracks.length },
    { id: 'artists', label: 'Artists', count: searchResults.artists.length },
    { id: 'albums', label: 'Albums', count: searchResults.albums.length },
    { id: 'playlists', label: 'Playlists', count: searchResults.playlists.length }
  ];

  const renderTracks = () => (
    <div className="space-y-2">
      {searchResults.tracks.map((track) => (
        <Track
          key={track.id}
          track={track}
          onPlay={onPlayTrack}
          isPlaying={currentTrack?.id === track.id && isPlaying}
          isCurrentTrack={currentTrack?.id === track.id}
        />
      ))}
    </div>
  );

  const renderArtists = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
      {searchResults.artists.map((artist) => (
        <div key={artist.id} className="bg-spotify-lightgray p-4 rounded-lg hover:bg-spotify-gray transition-colors cursor-pointer group">
          <div className="relative mb-4">
            {artist.images && artist.images[0] ? (
              <img
                src={artist.images[0].url}
                alt={artist.name}
                className="w-full aspect-square rounded-full shadow-lg"
              />
            ) : (
              <div className="w-full aspect-square bg-spotify-gray rounded-full flex items-center justify-center">
                <span className="text-4xl">👤</span>
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-white font-bold text-sm truncate mb-1">
              {artist.name}
            </h3>
            <p className="text-spotify-text text-xs">
              Artist • {artist.followers?.total?.toLocaleString() || 0} followers
            </p>
          </div>
        </div>
      ))}
    </div>
  );

  const renderAlbums = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
      {searchResults.albums.map((album) => (
        <div key={album.id} className="bg-spotify-lightgray p-4 rounded-lg hover:bg-spotify-gray transition-colors cursor-pointer group">
          <div className="relative mb-4">
            {album.images && album.images[0] ? (
              <img
                src={album.images[0].url}
                alt={album.name}
                className="w-full aspect-square rounded-lg shadow-lg"
              />
            ) : (
              <div className="w-full aspect-square bg-spotify-gray rounded-lg flex items-center justify-center">
                <span className="text-4xl">💿</span>
              </div>
            )}
            <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="bg-spotify-green text-black w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform">
                ▶️
              </button>
            </div>
          </div>
          <div className="min-w-0">
            <h3 className="text-white font-bold text-sm truncate mb-1">
              {album.name}
            </h3>
            <p className="text-spotify-text text-xs truncate">
              {album.artists?.map(artist => artist.name).join(', ')}
            </p>
            <p className="text-spotify-text text-xs">
              {album.release_date?.split('-')[0]} • {album.total_tracks} songs
            </p>
          </div>
        </div>
      ))}
    </div>
  );

  const renderPlaylists = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
      {searchResults.playlists.map((playlist) => (
        <Playlist
          key={playlist.id}
          playlist={playlist}
          onClick={() => window.location.href = `/playlist/${playlist.id}`}
        />
      ))}
    </div>
  );

  return (
    <div className="flex-1 bg-spotify-dark p-8 overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Search</h1>
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="What do you want to listen to?"
              value={searchQuery}
              onChange={handleInputChange}
              className="w-full bg-white text-black px-4 py-3 pl-12 rounded-full focus:outline-none focus:ring-2 focus:ring-spotify-green text-lg"
            />
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-xl">
              🔍
            </span>
          </div>
        </div>

        {/* Search Results */}
        {searchQuery && (
          <>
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

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-spotify-green"></div>
              </div>
            )}

            {/* Results */}
            {!loading && (
              <div>
                {activeTab === 'tracks' && renderTracks()}
                {activeTab === 'artists' && renderArtists()}
                {activeTab === 'albums' && renderAlbums()}
                {activeTab === 'playlists' && renderPlaylists()}
              </div>
            )}

            {/* No Results */}
            {!loading && Object.values(searchResults).every(arr => arr.length === 0) && (
              <div className="text-center py-8">
                <p className="text-spotify-text text-lg">No results found for "{searchQuery}"</p>
                <p className="text-spotify-text text-sm mt-2">Try searching for something else</p>
              </div>
            )}
          </>
        )}

        {/* Browse Categories */}
        {!searchQuery && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">Browse all</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {[
                { name: 'Made for you', color: 'bg-gradient-to-br from-purple-500 to-pink-500' },
                { name: 'Recently played', color: 'bg-gradient-to-br from-blue-500 to-cyan-500' },
                { name: 'Liked songs', color: 'bg-gradient-to-br from-green-500 to-emerald-500' },
                { name: 'Albums', color: 'bg-gradient-to-br from-orange-500 to-red-500' },
                { name: 'Artists', color: 'bg-gradient-to-br from-indigo-500 to-purple-500' },
                { name: 'Podcasts', color: 'bg-gradient-to-br from-yellow-500 to-orange-500' }
              ].map((category, index) => (
                <div
                  key={index}
                  className={`${category.color} p-6 rounded-lg cursor-pointer hover:scale-105 transition-transform`}
                >
                  <h3 className="text-white font-bold text-lg">{category.name}</h3>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
