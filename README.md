# Spotify Clone

A full-featured Spotify clone built with React, Tailwind CSS, and Spotify Web API. This application provides a complete music streaming experience with authentication, playlist management, search functionality, and audio playback.

## Features

### 🎵 Core Features
- **Spotify OAuth2 Authentication** - Secure login with Spotify account
- **Music Player** - Play/pause, skip tracks, volume control, progress bar
- **Playlist Management** - View and play your Spotify playlists
- **Search Functionality** - Search for tracks, artists, albums, and playlists
- **Library Management** - Access your saved songs and playlists
- **Responsive Design** - Works on desktop and mobile devices

### 🎨 UI/UX Features
- **Dark Theme** - Spotify-inspired dark interface
- **Modern Design** - Clean, intuitive user interface
- **Responsive Layout** - Adapts to different screen sizes
- **Smooth Animations** - Hover effects and transitions
- **Loading States** - User-friendly loading indicators

### 🔧 Technical Features
- **React Hooks** - Modern functional components
- **Context API** - Global state management for authentication
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API requests
- **Spotify Web API** - Full integration with Spotify's API

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Sidebar.js      # Navigation sidebar
│   ├── Header.js       # Top header with search
│   ├── Player.js       # Audio player controls
│   ├── Track.js        # Individual track component
│   └── Playlist.js     # Playlist card component
├── pages/              # Page components
│   ├── Home.js         # Dashboard/home page
│   ├── Search.js       # Search functionality
│   ├── Library.js      # User's music library
│   └── PlaylistDetails.js # Individual playlist view
├── context/            # React Context providers
│   └── AuthContext.js  # Authentication state management
├── utils/              # Utility functions
│   └── spotifyAPI.js   # Spotify API integration
└── App.js             # Main application component
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Spotify Developer Account

### 1. Clone and Install Dependencies

```bash
# Navigate to the project directory
cd sportify-clone

# Install dependencies
npm install
```

### 2. Spotify App Setup

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Log in with your Spotify account
3. Click "Create App"
4. Fill in the app details:
   - **App Name**: Spotify Clone (or any name you prefer)
   - **App Description**: A Spotify clone application
   - **Website**: `http://localhost:3000`
   - **Redirect URI**: `http://localhost:3000/`
5. Click "Save"
6. Copy your **Client ID**

### 3. Configure Authentication

1. Open `src/context/AuthContext.js`
2. Replace `YOUR_SPOTIFY_CLIENT_ID` with your actual Client ID:

```javascript
const SPOTIFY_CLIENT_ID = 'your_actual_client_id_here';
```

### 4. Start the Development Server

```bash
npm start
```

The application will open at `http://localhost:3000`

### 5. First Login

1. Click "Connect with Spotify"
2. You'll be redirected to Spotify's authorization page
3. Log in with your Spotify account
4. Grant permissions to the app
5. You'll be redirected back to the application

## Usage

### Navigation
- **Home**: View recently played tracks, top tracks, and playlists
- **Search**: Search for music across Spotify's catalog
- **Your Library**: Access your saved playlists and liked songs

### Music Player
- Click any track to start playing
- Use the player controls at the bottom:
  - Play/Pause button
  - Previous/Next track buttons
  - Progress bar (click to seek)
  - Volume control

### Playlists
- Click on any playlist to view its tracks
- Play individual tracks or the entire playlist
- View playlist details and track information

## API Endpoints Used

The application uses the following Spotify Web API endpoints:

- `GET /me` - User profile information
- `GET /me/playlists` - User's playlists
- `GET /playlists/{id}/tracks` - Playlist tracks
- `GET /search` - Search for tracks, artists, albums, playlists
- `GET /me/top/tracks` - User's top tracks
- `GET /me/player/recently-played` - Recently played tracks
- `GET /me/tracks` - User's saved tracks

## Customization

### Styling
The app uses Tailwind CSS with custom Spotify colors defined in `tailwind.config.js`:

```javascript
colors: {
  spotify: {
    green: '#1db954',
    dark: '#191414',
    gray: '#121212',
    lightgray: '#282828',
    text: '#b3b3b3',
  }
}
```

### Adding Features
- **New Pages**: Add components to `src/pages/` and routes to `App.js`
- **New Components**: Create reusable components in `src/components/`
- **API Integration**: Add new API calls to `src/utils/spotifyAPI.js`

## Troubleshooting

### Common Issues

1. **Authentication Error**
   - Ensure your Client ID is correct
   - Check that the redirect URI matches exactly: `http://localhost:3000/`
   - Make sure your Spotify app is not in development mode restrictions

2. **API Errors**
   - Check browser console for error messages
   - Ensure you have the required Spotify scopes
   - Verify your Spotify account has access to the requested data

3. **Styling Issues**
   - Make sure Tailwind CSS is properly configured
   - Check that all CSS classes are valid
   - Ensure the build process includes Tailwind

### Development Tips

- Use browser developer tools to inspect API responses
- Check the Network tab for failed requests
- Use React Developer Tools for component debugging
- Monitor console for JavaScript errors

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational purposes. Please respect Spotify's Terms of Service and API usage guidelines.

## Acknowledgments

- Spotify for providing the Web API
- React team for the amazing framework
- Tailwind CSS for the utility-first CSS framework
- The open-source community for inspiration and tools