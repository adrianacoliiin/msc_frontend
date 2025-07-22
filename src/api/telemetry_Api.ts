// src/api/telemetry_Api.ts
import { API_URL, DEVICES_URL, USERS_URL, MAINTENANCE_URL, AUTH_URL, TELEMETRY_URL } from '@env';

// 🔍 DEBUG: Comparar todas las variables
console.log('=== DEBUG VARIABLES DE ENTORNO ===');
console.log('API_URL:', API_URL, typeof API_URL);
console.log('DEVICES_URL:', DEVICES_URL, typeof DEVICES_URL);
console.log('USERS_URL:', USERS_URL, typeof USERS_URL);
console.log('MAINTENANCE_URL:', MAINTENANCE_URL, typeof MAINTENANCE_URL);
console.log('AUTH_URL:', AUTH_URL, typeof AUTH_URL);
console.log('TELEMETRY_URL:', TELEMETRY_URL, typeof TELEMETRY_URL);
console.log('================================');

// Usar la URL correcta - si TELEMETRY_URL está undefined, construir desde API_URL
const BASE_URL = TELEMETRY_URL || (API_URL ? API_URL.replace('3001', '3004') : 'http://192.168.1.18:3004');

console.log('🚀 BASE_URL final para telemetría:', BASE_URL);

export interface TelemetryReading {
  metric: string;
  value: number | boolean;
  timestamp: string; // ISO 8601
}

export interface TelemetryHistory {
  sensorType: string;
  readings: TelemetryReading[];
  timestamp: string;
}

export interface TelemetryStats {
  min: number;
  max: number;
  avg: number;
  count: number;
  metric: string;
}

export interface TelemetrySummary {
  interval: string;
  value: number;
  timestamp: string;
}

export interface AvailableMetric {
  metric: string;
  lastValue: number | boolean;
  lastTimestamp: string;
  count: number;
}

// Función helper para manejar respuestas HTTP
const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Error desconocido');
    console.error(`HTTP ${response.status}: ${errorText}`);
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return response.json();
};

export const getLatestTelemetry = async (
  deviceId: string,
  sensorType: string,
  token: string
): Promise<TelemetryReading[] | null> => {
  try {
    const url = `${BASE_URL}/telemetry/latest/${deviceId}?sensorType=${sensorType}`;
    console.log('Fetching latest telemetry from:', url);
    
    const res = await fetch(url, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
    });

    const data = await handleResponse(res);
    return data.data?.readings || null;
  } catch (error) {
    console.error('Error in getLatestTelemetry:', error);
    return null;
  }
};

export const getTelemetryHistory = async (
  deviceId: string,
  options: {
    sensorType?: string;
    metric?: string;
    from?: string;
    to?: string;
    limit?: number;
    page?: number;
  },
  token: string
): Promise<TelemetryHistory[] | null> => {
  try {
    const query = new URLSearchParams();
    if (options.sensorType) query.append('sensorType', options.sensorType);
    if (options.metric) query.append('metric', options.metric);
    if (options.from) query.append('from', options.from);
    if (options.to) query.append('to', options.to);
    if (options.limit) query.append('limit', options.limit.toString());
    if (options.page) query.append('page', options.page.toString());

    const url = `${BASE_URL}/telemetry/device/${deviceId}?${query}`;
    console.log('Fetching telemetry history from:', url);

    const res = await fetch(url, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
    });

    const data = await handleResponse(res);
    return data.data || null;
  } catch (error) {
    console.error('Error in getTelemetryHistory:', error);
    return null;
  }
};

export const getTelemetryStats = async (
  deviceId: string,
  metric: string,
  sensorType: string,
  token: string,
  from?: string,
  to?: string
): Promise<TelemetryStats | null> => {
  try {
    const query = new URLSearchParams();
    query.append('sensorType', sensorType);
    if (from) query.append('from', from);
    if (to) query.append('to', to);

    const url = `${BASE_URL}/telemetry/stats/${deviceId}/${metric}?${query}`;
    console.log('Fetching telemetry stats from:', url);

    const res = await fetch(url, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
    });

    const data = await handleResponse(res);
    return data.data || null;
  } catch (error) {
    console.error('Error in getTelemetryStats:', error);
    return null;
  }
};

export const getTelemetrySummary = async (
  deviceId: string,
  metric: string,
  sensorType: string,
  interval: '1h' | '1d' | '1w',
  token: string,
  from?: string,
  to?: string
): Promise<TelemetrySummary[] | null> => {
  try {
    const query = new URLSearchParams();
    query.append('sensorType', sensorType);
    query.append('interval', interval);
    if (from) query.append('from', from);
    if (to) query.append('to', to);

    const url = `${BASE_URL}/telemetry/summary/${deviceId}/${metric}?${query}`;
    console.log('Fetching telemetry summary from:', url);

    const res = await fetch(url, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
    });

    const data = await handleResponse(res);
    return data.data || null;
  } catch (error) {
    console.error('Error in getTelemetrySummary:', error);
    return null;
  }
};

export const getAvailableMetrics = async (
  deviceId: string,
  sensorType: string,
  token: string
): Promise<AvailableMetric[] | null> => {
  try {
    const query = new URLSearchParams();
    query.append('sensorType', sensorType);

    const url = `${BASE_URL}/telemetry/metrics/${deviceId}?${query}`;
    console.log('Fetching available metrics from:', url);

    const res = await fetch(url, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
    });

    const data = await handleResponse(res);
    const found = data.data?.find((group: any) => group._id === sensorType);
    return found?.metrics || null;
  } catch (error) {
    console.error('Error in getAvailableMetrics:', error);
    return null;
  }
};