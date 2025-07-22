// hooks/usePendingNotifications.ts
import { useState, useEffect, useCallback } from 'react';
import { getPendingUsers } from '../api/notificationApi';
import { useWebSocket } from './useWebSocket';
import { useAuth } from '../context/Auth_Context';

export const usePendingNotifications = () => {
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const { token, isAuthenticated, user } = useAuth();
  
  const isAdmin = user?.role === 'admin';

  const fetchPendingCount = useCallback(async () => {
    if (!isAuthenticated || !token || !isAdmin) {
      setPendingCount(0);
      return;
    }

    try {
      setLoading(true);
      const pendingUsers = await getPendingUsers(token);
      setPendingCount(pendingUsers.length);
    } catch (error) {
      console.error('Error fetching pending notifications:', error);
      setPendingCount(0);
    } finally {
      setLoading(false);
    }
  }, [token, isAuthenticated, isAdmin]);

  // Usar el hook de WebSocket con callbacks para notificaciones
  const { isConnected } = useWebSocket({
    token,
    autoConnect: isAdmin && isAuthenticated,
    onNotification: (notification) => {
      console.log('Nueva notificación recibida:', notification);
      // Si es una notificación de nuevo usuario, incrementar contador
      if (notification.type === 'new_user_registration') {
        setPendingCount(prev => prev + 1);
      }
      // Si es una actualización de estado de usuario, refrescar contador
      else if (notification.type === 'user_status_updated') {
        fetchPendingCount();
      }
    },
    onConnect: () => {
      console.log('WebSocket conectado - cargando notificaciones pendientes');
      fetchPendingCount();
    },
    onError: (error) => {
      console.error('Error en WebSocket de notificaciones:', error);
    }
  });

  // Cargar el contador inicial cuando el usuario es admin
  useEffect(() => {
    if (isAdmin) {
      fetchPendingCount();
    }
  }, [isAdmin, fetchPendingCount]);

  return {
    pendingCount,
    loading,
    isConnected,
    refreshPendingCount: fetchPendingCount,
  };
};