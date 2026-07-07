import React, { createContext, useContext, useState, useEffect } from 'react';
import Pusher from 'pusher-js';

const PusherContext = createContext();

export const usePusher = () => useContext(PusherContext);

export const PusherProvider = ({ children }) => {
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [pusherInstance, setPusherInstance] = useState(null);

  useEffect(() => {
    const pusherKey = process.env.REACT_APP_PUSHER_KEY || 'your_pusher_key';
    const pusherCluster = process.env.REACT_APP_PUSHER_CLUSTER || 'your_pusher_cluster';

    if (pusherKey === 'your_pusher_key' || !pusherKey) {
      console.warn('Pusher credentials missing or default. Falling back to offline.');
      setConnectionStatus('offline');
      return;
    }

    setConnectionStatus('connecting');

    const pusher = new Pusher(pusherKey, {
      cluster: pusherCluster,
      forceTLS: true,
    });

    setPusherInstance(pusher);

    pusher.connection.bind('state_change', (states) => {
      // States.current can be: 'initialized', 'connecting', 'connected', 'unavailable', 'failed', 'disconnected'
      if (states.current === 'connected') {
        setConnectionStatus('connected');
      } else if (states.current === 'connecting' || states.current === 'unavailable') {
        // When unavailable, it tries to reconnect, matching 'Reconnecting...'
        setConnectionStatus('connecting');
      } else {
        setConnectionStatus('offline');
      }
    });

    return () => {
      pusher.disconnect();
    };
  }, []);

  return (
    <PusherContext.Provider value={{ connectionStatus, pusher: pusherInstance }}>
      {children}
    </PusherContext.Provider>
  );
};
