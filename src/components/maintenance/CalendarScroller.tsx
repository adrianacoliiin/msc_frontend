import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { format, parseISO, isSameDay, startOfDay, startOfWeek, addDays } from 'date-fns';
import { es } from 'date-fns/locale';
import { Ionicons } from '@expo/vector-icons';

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
  const isWeb = Platform.OS === 'web';

  // Estado para la semana actual mostrada
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => {
    // Iniciamos con la semana que contiene la fecha seleccionada
    return startOfWeek(selectedDate, { weekStartsOn: 1 }); // Lunes como primer día
  });

  // Actualizar la semana cuando cambia la fecha seleccionada desde fuera
  useEffect(() => {
    const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
    setCurrentWeekStart(weekStart);
  }, [selectedDate]);

  // Generar los días de la semana actual
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    return addDays(currentWeekStart, index);
  });

  // Navegar a la semana anterior
  const goToPreviousWeek = () => {
    setCurrentWeekStart(prev => addDays(prev, -7));
  };

  // Navegar a la semana siguiente
  const goToNextWeek = () => {
    setCurrentWeekStart(prev => addDays(prev, 7));
  };

  // Ir a la semana actual (hoy)
  const goToToday = () => {
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    setCurrentWeekStart(weekStart);
    onSelectDate(today);
  };

  const isSelectedDateToday = isSameDay(selectedDate, new Date());

  // Función para verificar si un día tiene mantenimientos
  const hasMaintenance = (date: Date) => {
    if (!maintenanceDates || maintenanceDates.length === 0) {
      return false;
    }

    return maintenanceDates.some((maintenanceDate) => {
      try {
        let dateToCompare: Date;
        
        if (typeof maintenanceDate === 'string') {
          // Las fechas de MongoDB vienen en UTC, necesitamos tratarlas como locales
          // Parseamos la fecha como si fuera local, no UTC
          if (maintenanceDate.includes('T')) {
            // Formato ISO: "2025-07-22T22:45:00.000Z"
            // Extraer solo la parte de fecha y tratarla como local
            const datePart = maintenanceDate.split('T')[0]; // "2025-07-22"
            const [year, month, day] = datePart.split('-').map(Number);
            dateToCompare = new Date(year, month - 1, day); // Crear fecha local
          } else {
            // Formato simple: "2025-07-22"
            const [year, month, day] = maintenanceDate.split('-').map(Number);
            dateToCompare = new Date(year, month - 1, day);
          }
        } else {
          // Si es objeto Date, extraer componentes y crear fecha local
          const utcDate = new Date(maintenanceDate);
          dateToCompare = new Date(
            utcDate.getUTCFullYear(),
            utcDate.getUTCMonth(), 
            utcDate.getUTCDate()
          );
        }

        // Comparar solo las fechas locales (sin hora)
        const calendarDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const maintenanceLocalDate = new Date(
          dateToCompare.getFullYear(), 
          dateToCompare.getMonth(), 
          dateToCompare.getDate()
        );
        
        return calendarDate.getTime() === maintenanceLocalDate.getTime();
      } catch (error) {
        console.error('Error parsing maintenance date:', maintenanceDate, error);
        return false;
      }
    });
  };

  return (
    <View style={styles.container}>
      {/* Header con fecha seleccionada y botón Hoy */}
      <View style={styles.dateHeaderContainer}>
        <View style={styles.dateInfoContainer}>
          <Text style={styles.selectedDay}>
            {selectedDate.getDate()}
          </Text>
          <View style={styles.dateTextContainer}>
            <Text style={styles.selectedDateText}>
              {format(selectedDate, 'EEEE', { locale: es })}
            </Text>
            <Text style={styles.selectedMonthText}>
              {format(selectedDate, 'MMMM yyyy', { locale: es })}
            </Text>
          </View>
        </View>
        
        {!isSelectedDateToday && (
          <TouchableOpacity
            onPress={goToToday}
            style={styles.todayButton}
            activeOpacity={0.7}
          >
            <Text style={styles.todayButtonText}>Hoy</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Controles de navegación */}
      <View style={styles.navigationContainer}>
        <TouchableOpacity
          onPress={goToPreviousWeek}
          style={styles.navButton}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={20} color="#1a365d" />
        </TouchableOpacity>

        <Text style={styles.weekRangeText}>
          {format(currentWeekStart, 'd MMM', { locale: es })} - {format(addDays(currentWeekStart, 6), 'd MMM yyyy', { locale: es })}
        </Text>

        <TouchableOpacity
          onPress={goToNextWeek}
          style={styles.navButton}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-forward" size={20} color="#1a365d" />
        </TouchableOpacity>
      </View>

      {/* Días de la semana */}
      <View style={[
        styles.calendarWrapper,
        isWeb && styles.calendarWrapperWeb
      ]}>
        <View style={[
          styles.weekContainer,
          isWeb && styles.weekContainerWeb
        ]}>
          {weekDays.map((date, index) => {
            const isSelected = isSameDay(date, selectedDate);
            const isToday = isSameDay(date, new Date());
            const dayHasMaintenance = hasMaintenance(date);

            const dayLetter = format(date, 'EEEEEE', { locale: es }).charAt(0).toUpperCase();

            return (
              <TouchableOpacity
                key={date.toISOString()}
                style={[
                  styles.dayContainer,
                  isWeb && styles.dayContainerWeb,
                  isSelected && styles.selectedDayContainer,
                  isToday && !isSelected && styles.todayContainer,
                ]}
                onPress={() => onSelectDate(date)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.dayLetter,
                    isSelected && styles.selectedDayText,
                    isToday && !isSelected && styles.todayText,
                  ]}
                >
                  {dayLetter}
                </Text>
                <Text
                  style={[
                    styles.dayText,
                    isSelected && styles.selectedDayText,
                    isToday && !isSelected && styles.todayText,
                  ]}
                >
                  {date.getDate()}
                </Text>
                {dayHasMaintenance && (
                  <View 
                    style={[
                      styles.dot,
                      isSelected && styles.selectedDot
                    ]} 
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  dateHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  dateInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedDay: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1a365d',
    marginRight: 12,
  },
  dateTextContainer: {
    justifyContent: 'center',
  },
  selectedDateText: {
    fontSize: 16,
    color: '#1a365d',
    textTransform: 'capitalize',
    fontWeight: '600',
    lineHeight: 20,
  },
  selectedMonthText: {
    fontSize: 14,
    color: '#6c757d',
    textTransform: 'capitalize',
    lineHeight: 18,
  },
  todayButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
  },
  todayButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a365d',
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  navButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    minWidth: 40,
    alignItems: 'center',
  },
  weekRangeText: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    fontWeight: '500',
  },
  calendarWrapper: {
    paddingHorizontal: 16,
  },
  calendarWrapperWeb: {
    paddingHorizontal: 24,
  },
  weekContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  weekContainerWeb: {
    justifyContent: 'space-between',
    paddingHorizontal: 0,
  },
  scrollContainer: {
    paddingVertical: 8,
    justifyContent: 'space-around',
  },
  scrollContainerWeb: {
    justifyContent: 'space-between',
    paddingHorizontal: 0,
  },
  dayContainer: {
    width: 44,
    height: 60,
    borderRadius: 12,
    marginHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  dayContainerWeb: {
    flex: 1,
    marginHorizontal: 8,
    maxWidth: 80,
    minWidth: 50,
  },
  selectedDayContainer: {
    backgroundColor: '#1a365d',
  },
  todayContainer: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  dayText: {
    fontSize: 16,
    color: '#212529',
    fontWeight: '600',
  },
  dayLetter: {
    fontSize: 12,
    color: '#6c757d',
    fontWeight: '500',
    marginBottom: 2,
  },
  selectedDayText: {
    color: 'white',
  },
  todayText: {
    color: '#1a365d',
    fontWeight: '700',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ef4444',
    marginTop: 2,
    position: 'absolute',
    bottom: 4,
  },
  selectedDot: {
    backgroundColor: 'white',
  },
});