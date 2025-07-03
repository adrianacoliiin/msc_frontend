import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function Monitoreo() {
  const [selectedMonth, setSelectedMonth] = useState('Marzo 2025');

  // Datos de ejemplo para las habitaciones
  const habitaciones = [
    {
      id: 1,
      nombre: 'Habitacion 1',
      dispositivos: '4/4',
      dispositivosTexto: 'Dispositivos on',
      metricas: [
        { tipo: 'humidity', valor: '57.0', unidad: '% HR', color: '#4A90E2' },
        { tipo: 'temperature', valor: '23', unidad: '°C', color: '#FF6B6B' },
        { tipo: 'co2', valor: '400', unidad: 'ppm', color: '#E74C3C' },
        { tipo: 'humidity', valor: '57.0', unidad: '% HR', color: '#9B59B6' },
      ]
    },
    {
      id: 2,
      nombre: 'Habitacion 2',
      dispositivos: '4/4',
      dispositivosTexto: 'Dispositivos on',
      metricas: []
    }
  ];

  // Datos para el feedback
  const feedbackData = {
    porcentaje: '20%',
    tendencia: 'up',
    mes1: { valor: 423, periodo: 'Esta mes(1 jul-18 jul)' },
    mes2: { valor: 233, periodo: 'Ultimo mes(3jun-10jun)' }
  };

  // Datos para la gráfica
  const chartData = {
    labels: ['', '', '', '', '', ''],
    datasets: [
      {
        data: [1, 4, 3.5, 3.8, 2.5, 2],
        color: (opacity = 1) => `rgba(32, 61, 127, ${opacity})`,
        strokeWidth: 3,
      },
    ],
  };

  const chartConfig = {
    backgroundGradientFrom: '#fff',
    backgroundGradientTo: '#fff',
    color: (opacity = 1) => `rgba(32, 61, 127, ${opacity})`,
    strokeWidth: 3,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
    propsForDots: {
      r: '6',
      strokeWidth: '3',
      stroke: '#203D7F',
      fill: '#203D7F'
    },
    propsForBackgroundLines: {
      strokeWidth: 1,
      stroke: '#e0e0e0',
      strokeDasharray: '0'
    },
    propsForLabels: {
      fontSize: 12,
      fill: '#666'
    }
  };

  const getMetricIcon = (tipo) => {
    switch (tipo) {
      case 'humidity':
        return 'water';
      case 'temperature':
        return 'thermometer';
      case 'co2':
        return 'flame';
      default:
        return 'stats-chart';
    }
  };

  const getMetricColor = (color) => {
    return color;
  };

  const renderMetrica = (metrica, index) => (
    <View key={index} style={[styles.metricCard, { backgroundColor: '#fff' }]}>
      <View style={[styles.metricIcon, { backgroundColor: metrica.color + '20' }]}>
        <Ionicons 
          name={getMetricIcon(metrica.tipo)} 
          size={20} 
          color={metrica.color} 
        />
      </View>
      <Text style={styles.metricValue}>{metrica.valor}</Text>
      <Text style={styles.metricUnit}>{metrica.unidad}</Text>
    </View>
  );

  const renderHabitacion = (habitacion, index) => (
    <View key={habitacion.id} style={[styles.habitacionCard, index > 0 && { marginLeft: 15 }]}>
      <Text style={styles.habitacionTitle}>{habitacion.nombre}</Text>
      
      <View style={styles.metricsContainer}>
        {habitacion.metricas.map((metrica, idx) => renderMetrica(metrica, idx))}
      </View>
      
      <View style={styles.dispositivosInfo}>
        <Text style={styles.dispositivosCount}>{habitacion.dispositivos}</Text>
        <Text style={styles.dispositivosText}>{habitacion.dispositivosTexto}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Monitoreo</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Habitaciones Horizontales */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.habitacionesScroll}
          contentContainerStyle={styles.habitacionesContainer}
        >
          {habitaciones.map((habitacion, index) => renderHabitacion(habitacion, index))}
        </ScrollView>

        {/* Feedback Section */}
        <View style={styles.feedbackContainer}>
          <View style={styles.feedbackHeader}>
            <Text style={styles.feedbackTitle}>Feedback</Text>
            <View style={styles.feedbackPercentage}>
              <Text style={styles.percentageText}>{feedbackData.porcentaje}</Text>
              <Ionicons 
                name="caret-up" 
                size={16} 
                color="#4CAF50" 
                style={styles.trendIcon}
              />
            </View>
          </View>
          
          <View style={styles.feedbackStats}>
            <View style={styles.feedbackStat}>
              <View style={[styles.statIndicator, { backgroundColor: '#203D7F' }]} />
              <Text style={styles.statValue}>{feedbackData.mes1.valor}</Text>
              <Text style={styles.statPeriod}>{feedbackData.mes1.periodo}</Text>
            </View>
            
            <View style={styles.feedbackStat}>
              <View style={[styles.statIndicator, { backgroundColor: '#203D7F' }]} />
              <Text style={styles.statValue}>{feedbackData.mes2.valor}</Text>
              <Text style={styles.statPeriod}>{feedbackData.mes2.periodo}</Text>
            </View>
          </View>
        </View>

        {/* Habitaciones Chart Section */}
        <View style={styles.chartContainer}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Habitaciones</Text>
            <TouchableOpacity style={styles.monthSelector}>
              <Text style={styles.monthText}>{selectedMonth}</Text>
              <Ionicons name="calendar" size={16} color="#fff" style={styles.calendarIcon} />
              <Ionicons name="chevron-down" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.chartWrapper}>
            <LineChart
              data={chartData}
              width={SCREEN_WIDTH - 60}
              height={200}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
              withInnerLines={true}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={true}
              fromZero={true}
              segments={4}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
  },
  habitacionesScroll: {
    marginTop: 20,
  },
  habitacionesContainer: {
    paddingHorizontal: 20,
  },
  habitacionCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: SCREEN_WIDTH - 40,
    minWidth: 320,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  habitacionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  metricsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  metricCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minWidth: 100,
  },
  metricIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 4,
  },
  metricUnit: {
    fontSize: 14,
    color: '#666',
  },
  dispositivosInfo: {
    alignItems: 'flex-start',
  },
  dispositivosCount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  dispositivosText: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  feedbackContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  feedbackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  feedbackTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  feedbackPercentage: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginRight: 4,
  },
  trendIcon: {
    marginLeft: 2,
  },
  feedbackStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  feedbackStat: {
    flex: 1,
    alignItems: 'flex-start',
  },
  statIndicator: {
    width: 4,
    height: 20,
    borderRadius: 2,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statPeriod: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  chartContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#203D7F',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  monthText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginRight: 8,
  },
  calendarIcon: {
    marginRight: 4,
  },
  chartWrapper: {
    alignItems: 'center',
  },
  chart: {
    borderRadius: 10,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
});