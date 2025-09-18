import axios from 'axios';

// Base URL for Spotify Web API
const BASE_URL = 'https://api.spotify.com/v1';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: BASE_URL,
});

// Add request interceptor to include auth token
export const setAuthToken = (token) => {
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
  }
};

// API functions
export const spotifyAPI = {
  // Get user profile
  getUserProfile: () => apiClient.get('/me'),
  
  // Get user playlists
  getUserPlaylists: (limit = 50) => apiClient.get(`/me/playlists?limit=${limit}`),
  
  // Get playlist tracks
  getPlaylistTracks: (playlistId) => apiClient.get(`/playlists/${playlistId}/tracks`),
  
  // Search for tracks, artists, albums, playlists
  search: (query, types = ['track', 'artist', 'album', 'playlist'], limit = 20) => 
    apiClient.get(`/search?q=${encodeURIComponent(query)}&type=${types.join(',')}&limit=${limit}`),
  
  // Get user's top tracks
  getTopTracks: (timeRange = 'medium_term', limit = 20) => 
    apiClient.get(`/me/top/tracks?time_range=${timeRange}&limit=${limit}`),
  
  // Get user's recently played tracks
  getRecentlyPlayed: (limit = 20) => 
    apiClient.get(`/me/player/recently-played?limit=${limit}`),
  
  // Get track details
  getTrack: (trackId) => apiClient.get(`/tracks/${trackId}`),
  
  // Get album details
  getAlbum: (albumId) => apiClient.get(`/albums/${albumId}`),
  
  // Get artist details
  getArtist: (artistId) => apiClient.get(`/artists/${artistId}`),
  
  // Get artist's top tracks
  getArtistTopTracks: (artistId, market = 'US') => 
    apiClient.get(`/artists/${artistId}/top-tracks?market=${market}`),

  // Playback controls
  transferPlayback: (deviceIds, play = true) =>
    apiClient.put('/me/player', { device_ids: deviceIds, play }),
  playUris: (uris, positionMs = 0) =>
    apiClient.put('/me/player/play', { uris, position_ms: positionMs }),
  playContext: (contextUri, offset = undefined, positionMs = 0) =>
    apiClient.put('/me/player/play', { context_uri: contextUri, offset, position_ms: positionMs }),
  pause: () => apiClient.put('/me/player/pause'),
  next: () => apiClient.post('/me/player/next'),
  previous: () => apiClient.post('/me/player/previous'),
  getPlaybackState: () => apiClient.get('/me/player'),
};

export default spotifyAPI;
