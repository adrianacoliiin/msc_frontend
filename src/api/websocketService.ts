// api/websocketService.ts
import { io, Socket } from 'socket.io-client';
import { AUTH_URL } from '@env'; // Usando tu patrón de variables de entorno

// Por defecto usar el auth-service (puerto 3001 según tu docker-compose)
const WEBSOCKET_URL = AUTH_URL || 'http://localhost:3001';

export interface NotificationData {
  type: string;
  data: any;
  timestamp: string;
}

class WebSocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, ((data: any) => void)[]> = new Map();

  connect(token: string, serverUrl: string = WEBSOCKET_URL) {
    if (this.socket?.connected) {
      console.log('Already connected to WebSocket');
      return;
    }

    this.socket = io(serverUrl, {
      auth: {
        token: token
      },
      transports: ['websocket', 'polling']
    });

    this.setupEventListeners();
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to WebSocket server');
      this.emit('connection_status', { connected: true });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected from WebSocket server:', reason);
      this.emit('connection_status', { connected: false, reason });
    });

    this.socket.on('connected', (data) => {
      console.log('WebSocket authentication successful:', data);
      this.emit('authenticated', data);
    });

    this.socket.on('notification', (notification: NotificationData) => {
      console.log('Received notification:', notification);
      this.emit('notification', notification);
      
      // Emit specific notification types
      this.emit(`notification_${notification.type}`, notification.data);
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      this.emit('connection_error', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
    }
  }

  // Suscribirse a eventos
  on(event: string, callback: (data: any) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  // Desuscribirse de eventos
  off(event: string, callback?: (data: any) => void) {
    if (!this.listeners.has(event)) return;

    if (callback) {
      const listeners = this.listeners.get(event)!;
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    } else {
      this.listeners.delete(event);
    }
  }

  // Emitir eventos internamente
  private emit(event: string, data: any) {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.forEach(callback => callback(data));
    }
  }

  // Enviar mensaje al servidor
  send(event: string, data?: any) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Cannot send message: WebSocket not connected');
    }
  }

  // Obtener estado de conexión
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Ping al servidor
  ping() {
    this.send('ping');
  }
}

export const websocketService = new WebSocketService();