import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const loadSpotifySDK = () =>
  new Promise((resolve) => {
    const existing = document.getElementById('spotify-sdk');
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.id = 'spotify-sdk';
    script.src = 'https://sdk.scdn.co/spotify-player.js';
    script.async = true;
    document.body.appendChild(script);
    script.onload = () => resolve();
  });

const WebPlayer = () => {
  const { token, setDeviceId } = useAuth();

  useEffect(() => {
    if (!token) return;

    let player;
    let isCancelled = false;

    const setup = async () => {
      await loadSpotifySDK();

      window.onSpotifyWebPlaybackSDKReady = () => {
        if (isCancelled) return;
        player = new window.Spotify.Player({
          name: 'Spotify Clone Web Player',
          getOAuthToken: cb => cb(token),
          volume: 0.7,
        });

        player.addListener('ready', ({ device_id }) => {
          setDeviceId(device_id);
        });

        player.addListener('not_ready', ({ device_id }) => {
          // device went offline
        });

        player.addListener('initialization_error', ({ message }) => {
          console.error('SDK init error', message);
        });
        player.addListener('authentication_error', ({ message }) => {
          console.error('SDK auth error', message);
        });
        player.addListener('account_error', ({ message }) => {
          console.error('SDK account error', message);
        });

        player.connect();
      };
    };

    setup();

    return () => {
      isCancelled = true;
      try {
        player && player.disconnect();
      } catch {}
    };
  }, [token, setDeviceId]);

  return null;
};

export default WebPlayer;


