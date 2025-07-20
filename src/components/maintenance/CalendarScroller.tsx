import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { format, getDaysInMonth, parseISO,isSameDay, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';


interface Props {
  selectedDate: Date;
  currentMonth: Date;
  onSelectDate: (date: Date) => void;
  maintenanceDates: string[];
}

export default function CalendarScroller({
  selectedDate,
  currentMonth,
  onSelectDate,
  maintenanceDates,
}: Props) {
  const { width } = useWindowDimensions();
  const daysInMonth = getDaysInMonth(currentMonth);
  const isWeb = Platform.OS === 'web';

  const getDateForDay = (day: number) =>
    new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);

  const isSameDay = (d1: Date, d2: Date) =>
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear();

const renderItem = ({ item: day }: { item: number }) => {
  const date = getDateForDay(day);
  const isSelected = isSameDay(date, selectedDate);
  const hasMaintenance = maintenanceDates.some((d) => {
  const dateToCompare = typeof d === 'string' ? parseISO(d) : d;
  return isSameDay(startOfDay(dateToCompare), startOfDay(date));
});




  const dayLetter = format(date, 'EEEEEE', { locale: es }).charAt(0).toUpperCase();

  return (
    <TouchableOpacity
      style={[
        styles.dayContainer,
        isSelected && styles.selectedDayContainer,
      ]}
      onPress={() => onSelectDate(date)}
    >
      <Text
        style={[
          styles.dayLetter,
          isSelected && styles.selectedDayText,
        ]}
      >
        {dayLetter}
      </Text>
      <Text
        style={[
          styles.dayText,
          isSelected && styles.selectedDayText,
        ]}
      >
        {day}
      </Text>
      {hasMaintenance && <View style={styles.dot} />}
    </TouchableOpacity>
  );
};


  return (
    <View style={{ marginBottom: 12 }}>
      <View style={{ alignItems: 'center', marginBottom: 8 }}>
        <Text style={{ fontSize: 36, fontWeight: 'bold', color: '#1a365d' }}>
          {selectedDate.getDate()}
        </Text>
        <Text style={{ fontSize: 16, color: '#6c757d' }}>
          {format(selectedDate, 'EEEE, MMMM yyyy', { locale: es })}
        </Text>
      </View>

      <FlatList
        data={Array.from({ length: daysInMonth }, (_, i) => i + 1)}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.toString()}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingHorizontal: isWeb ? 10 : 16 },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingVertical: 8,
  },
  dayContainer: {
    width: 40,
    height: 60,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  selectedDayContainer: {
    backgroundColor: '#1a365d',
  },
  dayText: {
    fontSize: 16,
    color: '#212529',
    fontWeight: '600',
  },
  dayLetter: {
    fontSize: 14,
    color: '#6c757d',
    fontWeight: '400',
  },
  selectedDayText: {
    color: 'white',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1a365d',
    marginTop: 2,
  },
});
