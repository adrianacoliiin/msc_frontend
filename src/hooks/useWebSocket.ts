// hooks/useWebSocket.ts
import { useEffect, useState, useCallback, useRef } from 'react';
import { websocketService } from '../api/websocketService';
import { AUTH_URL } from '@env';

interface UseWebSocketOptions {
  token?: string;
  autoConnect?: boolean;
  onConnect?: () => void;
  onDisconnect?: (reason: string) => void;
  onNotification?: (notification: any) => void;
  onError?: (error: any) => void;
}

export const useWebSocket = (options: UseWebSocketOptions = {}) => {
  const {
    token,
    autoConnect = true,
    onConnect,
    onDisconnect,
    onNotification,
    onError
  } = options;

  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  
  // Referencias para evitar dependencias en useEffect
  const onConnectRef = useRef(onConnect);
  const onDisconnectRef = useRef(onDisconnect);
  const onNotificationRef = useRef(onNotification);
  const onErrorRef = useRef(onError);

  // Actualizar referencias
  useEffect(() => {
    onConnectRef.current = onConnect;
    onDisconnectRef.current = onDisconnect;
    onNotificationRef.current = onNotification;
    onErrorRef.current = onError;
  });

  const connect = useCallback((authToken?: string) => {
    const tokenToUse = authToken || token;
    
    if (!tokenToUse) {
      console.warn('No token provided for WebSocket connection');
      return;
    }

    try {
      websocketService.connect(tokenToUse, AUTH_URL);
      setConnectionError(null);
    } catch (error) {
      console.error('Error connecting to WebSocket:', error);
      setConnectionError('Failed to connect');
      onErrorRef.current?.(error);
    }
  }, [token]);

  const disconnect = useCallback(() => {
    websocketService.disconnect();
    setIsConnected(false);
  }, []);

  const sendMessage = useCallback((event: string, data?: any) => {
    if (isConnected) {
      websocketService.send(event, data);
    } else {
      console.warn('Cannot send message: WebSocket not connected');
    }
  }, [isConnected]);

  // Configurar listeners de WebSocket
  useEffect(() => {
    const handleConnectionStatus = (data: { connected: boolean; reason?: string }) => {
      setIsConnected(data.connected);
      if (data.connected) {
        onConnectRef.current?.();
      } else {
        onDisconnectRef.current?.(data.reason || 'Unknown');
      }
    };

    const handleNotification = (notification: any) => {
      setNotifications(prev => [notification, ...prev]);
      onNotificationRef.current?.(notification);
    };

    const handleError = (error: any) => {
      console.error('WebSocket error:', error);
      setConnectionError(error.message || 'Connection error');
      onErrorRef.current?.(error);
    };

    const handleAuthenticated = (data: any) => {
      console.log('WebSocket authenticated:', data);
      setIsConnected(true);
      setConnectionError(null);
    };

    // Registrar listeners
    websocketService.on('connection_status', handleConnectionStatus);
    websocketService.on('notification', handleNotification);
    websocketService.on('connection_error', handleError);
    websocketService.on('authenticated', handleAuthenticated);

    return () => {
      // Limpiar listeners
      websocketService.off('connection_status', handleConnectionStatus);
      websocketService.off('notification', handleNotification);
      websocketService.off('connection_error', handleError);
      websocketService.off('authenticated', handleAuthenticated);
    };
  }, []);

  // Auto-conectar si está habilitado y hay token
  useEffect(() => {
    if (autoConnect && token) {
      connect(token);
    }

    return () => {
      if (autoConnect) {
        disconnect();
      }
    };
  }, [autoConnect, token, connect, disconnect]);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const markNotificationAsRead = useCallback((notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, read: true }
          : notif
      )
    );
  }, []);

  return {
    isConnected,
    connectionError,
    notifications,
    connect,
    disconnect,
    sendMessage,
    clearNotifications,
    markNotificationAsRead,
    // Métodos de conveniencia
    ping: () => sendMessage('ping'),
    isWebSocketSupported: () => websocketService.isConnected(),
  };
};