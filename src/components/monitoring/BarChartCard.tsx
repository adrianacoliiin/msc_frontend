import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface BarChartCardProps {
  title: string;
  data: { day: string; value: number }[];
  selectedDay?: string;
  maxValue?: number;
}

export default function BarChartCard({ 
  title, 
  data, 
  selectedDay = 'Martes',
  maxValue = 12
}: BarChartCardProps) {
  const stats = [
    { label: 'Hora más alta', value: '4:00 AM' },
    { label: 'Hora más baja', value: '6:00 PM' },
    { label: 'Promedio', value: '2:00 PM' },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      
      <View style={styles.chartContainer}>
        <View style={styles.yAxis}>
          {Array.from({ length: 13 }, (_, i) => 12 - i).map((value) => (
            <Text key={value} style={styles.yAxisLabel}>
              {value === 0 ? '0' : value.toString().padStart(2, '0')}
            </Text>
          ))}
        </View>
        
        <View style={styles.barsContainer}>
          {data.map((item, index) => (
            <View key={index} style={styles.barColumn}>
              <View style={styles.barWrapper}>
                <View 
                  style={[
                    styles.bar,
                    { 
                      height: `${(item.value / maxValue) * 100}%`,
                      backgroundColor: item.day === selectedDay ? '#4a90e2' : '#4a90e2'
                    }
                  ]} 
                />
              </View>
              <Text style={styles.dayLabel}>{item.day}</Text>
            </View>
          ))}
        </View>
      </View>
      
      <View style={styles.daySelector}>
        <Text style={styles.selectedDay}>{selectedDay}</Text>
        <Text style={styles.dropdownIcon}>⌄</Text>
      </View>
      
      <View style={styles.statsContainer}>
        {stats.map((stat, index) => (
          <View key={index} style={styles.statItem}>
            <Text style={styles.statLabel}>{stat.label}</Text>
            <Text style={styles.statValue}>{stat.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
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
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  chartContainer: {
    flexDirection: 'row',
    height: 150,
    marginBottom: 15,
  },
  yAxis: {
    justifyContent: 'space-between',
    marginRight: 10,
    paddingTop: 5,
    paddingBottom: 20,
  },
  yAxisLabel: {
    fontSize: 10,
    color: '#666',
    textAlign: 'right',
    minWidth: 15,
  },
  barsContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barWrapper: {
    height: 130,
    width: 20,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  bar: {
    width: '100%',
    borderRadius: 10,
    minHeight: 2,
  },
  dayLabel: {
    fontSize: 10,
    color: '#666',
    fontWeight: '500',
  },
  daySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  selectedDay: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginRight: 5,
  },
  dropdownIcon: {
    fontSize: 12,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: '#666',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
});