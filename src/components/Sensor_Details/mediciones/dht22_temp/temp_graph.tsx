import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface Props {
  data: { timestamp: string; temperature: number }[];
}

export default function TempGraph({ data }: Props) {
  if (Platform.OS !== 'web') {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>📈 Historial de temperatura</Text>
        <Text style={{ color: '#888' }}>La gráfica está disponible solo en la versión web.</Text>
      </View>
    );
  }

  const formattedData = data.map((item) => ({
    ...item,
timestamp: new Date(item.timestamp).toLocaleTimeString([], {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

  }));

  const allZero = data.every((item) => item.temperature === 0);

  if (allZero) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>📈 Historial de temperatura</Text>
        <Text style={{ color: '#888', textAlign: 'center' }}>
          No hay variaciones en las lecturas de temperatura.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>📈 Historial de temperatura</Text>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={formattedData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1a365d" stopOpacity={0.7} />
              <stop offset="95%" stopColor="#1a365d" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <XAxis dataKey="timestamp" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} domain={[0, 50]} />
          <CartesianGrid strokeDasharray="3 3" />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="temperature"
            stroke="#1a365d"
            fillOpacity={1}
            fill="url(#colorTemp)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    marginTop: 10,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a365d',
    marginBottom: 12,
  },
});
