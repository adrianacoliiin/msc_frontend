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
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import NotificationsModal from '../modales/NotificationsModal';
import { useAuth } from '../../context/Auth_Context';
import { usePendingNotifications } from '../../hooks/usePendingNotifications';
import MonitoringGaugeCard from '../../components/monitoring/MonitoringGaugeCard';
import RoomStatusCard from '../../components/monitoring/RoomStatusCard';
import WeeklyChartCard from '../../components/monitoring/WeeklyChartCard';
import BarChartCard from '../../components/monitoring/BarChartCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function Monitoreo() {
  const [selectedMonth, setSelectedMonth] = useState('Marzo 2025');
  const [showNotifications, setShowNotifications] = useState(false);
  const { user } = useAuth();
  const { width } = useWindowDimensions();

  const isAdmin = user?.role === 'admin';
  const isWebDesktop = Platform.OS === 'web' && width >= 768;

  // Hook para notificaciones pendientes - solo para admins
  const { pendingCount, refreshPendingCount } = usePendingNotifications();

  // Función para manejar el cierre del modal y refrescar contador
  const handleCloseNotifications = () => {
    setShowNotifications(false);
    // Refrescar el contador al cerrar el modal por si hubo cambios
    refreshPendingCount();
  };

  // Formatear el número del badge (máximo 99+)
  const formatBadgeNumber = (count: number) => {
    if (count === 0) return '';
    if (count > 99) return '99+';
    return count.toString();
  };

  // Datos de ejemplo para móvil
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
      ],
    },
    {
      id: 2,
      nombre: 'Habitacion 2',
      dispositivos: '4/4',
      dispositivosTexto: 'Dispositivos on',
      metricas: [],
    },
  ];

  const feedbackData = {
    porcentaje: '20%',
    tendencia: 'up',
    mes1: { valor: 423, periodo: 'Esta mes (1 jul-18 jul)' },
    mes2: { valor: 233, periodo: 'Ultimo mes (3 jun-10 jun)' },
  };

  // Datos para diseño web
  const webData = {
    roomName: 'Habitacion 1',
    devicesStatus: '4/4 Dispositivos ON',
    gaugeData: [
      { value: 400, maxValue: 1000, unit: 'ppm', label: 'Gases', iconName: 'flame' as any, color: '#4a90e2' },
      { value: 20, maxValue: 100, unit: '% O₂', label: 'Oxígeno', iconName: 'leaf' as any, color: '#4a90e2' },
      { value: 23, maxValue: 50, unit: '°C', label: 'Temperatura', iconName: 'thermometer' as any, color: '#4a90e2' },
      { value: 57, maxValue: 100, unit: '% HR', label: 'Humedad', iconName: 'water' as any, color: '#4a90e2' },
    ],
    weeklyData: [2, 3, 4, 3.5, 4, 3, 2, 1.5, 2.5],
    roomStatus: [
      { roomName: 'Habitacion 1', percentage: 90, color: '#4a90e2' },
      { roomName: 'Habitacion 2', percentage: 25, color: '#4a90e2' },
      { roomName: 'Habitacion 3', percentage: 100, color: '#4a90e2' },
    ],
    barChartData: [
      { day: 'L', value: 6 },
      { day: 'M', value: 10 },
      { day: 'M', value: 5 },
      { day: 'J', value: 3 },
      { day: 'V', value: 4 },
      { day: 'S', value: 8 },
      { day: 'D', value: 3 },
    ],
  };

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
      fill: '#203D7F',
    },
    propsForBackgroundLines: {
      strokeWidth: 1,
      stroke: '#e0e0e0',
      strokeDasharray: '0',
    },
    propsForLabels: {
      fontSize: 12,
      fill: '#666',
    },
  };

  const getMetricIcon = (tipo: string) => {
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

  const renderMetrica = (metrica: any, index: number) => (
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

  const renderHabitacion = (habitacion: any, index: number) => (
    <View key={habitacion.id} style={[styles.habitacionCard, index > 0 && { marginLeft: 15 }]}>      
      <Text style={styles.habitacionTitle}>{habitacion.nombre}</Text>      
      <View style={styles.metricsContainer}>
        {habitacion.metricas.map((m: any, i: number) => renderMetrica(m, i))}
      </View>
      <View style={styles.dispositivosInfo}>
        <Text style={styles.dispositivosCount}>{habitacion.dispositivos}</Text>
        <Text style={styles.dispositivosText}>{habitacion.dispositivosTexto}</Text>
      </View>
    </View>
  );

  // Componente del botón de notificaciones con badge dinámico
  const renderNotificationButton = () => {
    if (!isAdmin) return null;

    return (
      <TouchableOpacity 
        style={styles.notificationButton} 
        onPress={() => setShowNotifications(true)}
        activeOpacity={0.8}
      >
        <Ionicons name="notifications" size={24} color="#fff" />
        {pendingCount > 0 && (
          <View style={styles.notificationBadge}>
            <Text style={styles.badgeText}>{formatBadgeNumber(pendingCount)}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // Web Desktop
  if (isWebDesktop) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
        <ScrollView style={styles.webScrollContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.webContent}>
            {/* Header Card */}
            <View style={styles.webHeaderCard}>
              <Text style={styles.webRoomTitle}>{webData.roomName}</Text>
              <Text style={styles.webDevicesStatus}>{webData.devicesStatus}</Text>
            </View>
            
            {/* Gauges Card */}
            <View style={styles.webGaugesCard}>
              <View style={styles.webGaugesContainer}>
                {webData.gaugeData.map((g, i) => (
                  <View key={i} style={styles.webGaugeItem}>
                    <MonitoringGaugeCard {...g} />
                  </View>
                ))}
              </View>
            </View>
            
            {/* Charts Container */}
            <View style={styles.webChartsContainer}>
              <View style={styles.webChartCard}>
                <WeeklyChartCard title="Monitoreo mensual" data={webData.weeklyData} width={width * 0.35} height={150} />
              </View>
              <View style={styles.webChartCard}>
                <BarChartCard title="Registro semanal" data={webData.barChartData} />
              </View>
            </View>
            
            {/* Estado Habitaciones Card */}
            <View style={styles.webRoomStatusCard}>
              <Text style={styles.webSectionTitle}>Estado de las habitaciones</Text>
              <View style={styles.webRoomStatusGrid}>
                {webData.roomStatus.map((r, i) => (
                  <View key={i} style={styles.webRoomStatusItem}>
                    <RoomStatusCard {...r} />
                  </View>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
        
        {/* Botón de notificaciones para web */}
        {renderNotificationButton()}
        
        {/* Modal de notificaciones */}
        {isAdmin && (
          <NotificationsModal 
            visible={showNotifications} 
            onClose={handleCloseNotifications} 
          />
        )}
      </SafeAreaView>
    );
  }

  // Mobile
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Monitoreo</Text>
        </View>
     
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.habitacionesScroll} contentContainerStyle={styles.habitacionesContainer}>
          {habitaciones.map((h, i) => renderHabitacion(h, i))}
        </ScrollView>
        
        {/* Feedback */}
        <View style={styles.feedbackContainer}>
          <View style={styles.feedbackHeader}>
            <Text style={styles.feedbackTitle}>Feedback</Text>
            <View style={styles.feedbackPercentage}>
              <Text style={styles.percentageText}>{feedbackData.porcentaje}</Text>
              <Ionicons name="caret-up" size={14} color="#4CAF50" style={styles.trendIcon} />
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
        
        {/* Chart Mobile */}
        <View style={styles.chartContainer}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Habitaciones</Text>
            <TouchableOpacity style={styles.monthSelector} onPress={() => {/* abrir selector */}}>
              <Text style={styles.monthText}>{selectedMonth}</Text>
              <Ionicons name="calendar" size={16} color="#fff" style={styles.calendarIcon} />
              <Ionicons name="chevron-down" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.chartWrapper}>
            <LineChart
              data={chartData}
              width={SCREEN_WIDTH - 60}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
              withInnerLines
              withHorizontalLines
              fromZero
              segments={4}
            />
          </View>
        </View>
      </ScrollView>
      
      {/* Botón de notificaciones para móvil */}
      {renderNotificationButton()}
      
      {/* Modal de notificaciones */}
      {isAdmin && (
        <NotificationsModal 
          visible={showNotifications} 
          onClose={handleCloseNotifications} 
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { paddingHorizontal: 20, paddingVertical: 15, backgroundColor: '#f8f9fa', },
  headerTitle: {     
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    paddingTop:30,},
  content: { flex: 1 },
  habitacionesScroll: { marginTop: 20 },
  habitacionesContainer: { paddingHorizontal: 20 },
  habitacionCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, width: SCREEN_WIDTH - 40, minWidth: 320,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 5 },
  habitacionTitle: { fontSize: 20, fontWeight: '600', color: '#333', marginBottom: 20 },
  metricsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  metricCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 15,
    paddingVertical: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3, minWidth: 100 },
  metricIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  metricValue: { fontSize: 16, fontWeight: 'bold', color: '#333', marginRight: 4 },
  metricUnit: { fontSize: 14, color: '#666' },
  dispositivosInfo: { alignItems: 'flex-start' },
  dispositivosCount: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  dispositivosText: { fontSize: 14, color: '#666', marginTop: 2 },
  feedbackContainer: { backgroundColor: '#fff', marginHorizontal: 20, marginTop: 20, borderRadius: 15, padding: 15, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 5 },
  feedbackHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  feedbackTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  feedbackPercentage: { flexDirection: 'row', alignItems: 'center' },
  percentageText: { fontSize: 14, fontWeight: 'bold', color: '#4CAF50', marginRight: 4 },
  trendIcon: { marginLeft: 2 },
  feedbackStats: { flexDirection: 'row', justifyContent: 'space-between' },
  feedbackStat: { flex: 1, alignItems: 'flex-start' },
  statIndicator: { width: 4, height: 15, borderRadius: 2, marginBottom: 6 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 2 },
  statPeriod: { fontSize: 11, color: '#666', lineHeight: 14 },
  chartContainer: { backgroundColor: '#fff', marginHorizontal: 20, marginTop: 20, marginBottom: 90, borderRadius: 15, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 5 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  chartTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  monthSelector: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a365d', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  monthText: { color: '#fff', fontSize: 14, fontWeight: '500', marginRight: 8 },
  calendarIcon: { marginRight: 4 },
  chartWrapper: { alignItems: 'center' },
  chart: { borderRadius: 10 },
  
  // Estilos del botón de notificaciones mejorado
  notificationButton: { 
    position: 'absolute', 
    bottom: 20, 
    right: 20, 
    backgroundColor: '#1a365d', 
    width: 56, 
    height: 56, 
    borderRadius: 28,
    justifyContent: 'center', 
    alignItems: 'center', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 8, 
    elevation: 8,
    // Añadir efecto de hover para web
    ...(Platform.OS === 'web' && {
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    }),
  },
  
  // Badge de notificaciones mejorado - solo visible cuando hay notificaciones
  notificationBadge: { 
    position: 'absolute', 
    top: -5, 
    right: -5, 
    backgroundColor: '#FF4444', 
    minWidth: 20, 
    height: 20, 
    borderRadius: 10,
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 2, 
    borderColor: '#fff',
    paddingHorizontal: 6, // Para números de más de 1 dígito
  },
  
  badgeText: { 
    color: '#fff', 
    fontSize: 10, 
    fontWeight: 'bold',
    lineHeight: 12, // Mejor centrado vertical
  },
  
  // Web styles - Diseño Bento mejorado
  webScrollContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  
  webContent: { 
    flex: 1, 
    backgroundColor: '#f5f5f5', 
    padding: 20,
    paddingBottom: 30,
    maxWidth: 1400,
    alignSelf: 'center',
    width: '100%',
  },
  
  // Header Card - Más espaciado
  webHeaderCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 70,
  },
  webRoomTitle: { fontSize: 24, fontWeight: '700', color: '#333' },
  webDevicesStatus: { fontSize: 15, color: '#666', fontWeight: '500' },
  
  // Gauges Card - Altura fija y mejor espaciado
  webGaugesCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    minHeight: 180,
  },
  webGaugesContainer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    gap: 16,
    height: '100%',
  },
  webGaugeItem: { 
    flex: 1,
    minHeight: 140,
  },
  
  // Charts Container - Mejor separación
  webChartsContainer: { 
    flexDirection: 'row', 
    gap: 20, 
    marginBottom: 20,
    height: 240,
  },
  webChartCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    minHeight: 240,
    maxHeight: 240,
  },
  
  // Room Status Card - Separación clara del resto
  webRoomStatusCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    minHeight: 160,
    marginTop: 0, // Sin margin adicional para evitar solapamiento
  },
  webSectionTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    marginBottom: 16, 
    color: '#333' 
  },
  webRoomStatusGrid: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    gap: 16,
    height: '100%',
  },
  webRoomStatusItem: { 
    flex: 1,
    minHeight: 120,
  },
});