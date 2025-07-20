import React from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { addMonths, setMonth, setDate } from 'date-fns';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelectMonth: (date: Date) => void;
  currentMonth: Date;
}

const months = [
  'Enero', 'Febrero', 'Marzo', 'Abril',
  'Mayo', 'Junio', 'Julio', 'Agosto',
  'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export default function MonthSelectorModal({
  visible,
  onClose,
  onSelectMonth,
  currentMonth,
}: Props) {
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web' && width >= 768;

  const handleMonthSelect = (monthIndex: number) => {
    const updated = setMonth(currentMonth, monthIndex);
    onSelectMonth(setDate(updated, 1)); // Establecer día 1 del mes seleccionado
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.modal, isWeb && styles.modalWeb]}>
          <Text style={styles.title}>Seleccionar mes</Text>
          <ScrollView>
            {months.map((month, index) => (
              <TouchableOpacity
                key={index}
                style={styles.item}
                onPress={() => handleMonthSelect(index)}
              >
                <Text
                  style={[
                    styles.monthText,
                    index === currentMonth.getMonth() && styles.activeMonth,
                  ]}
                >
                  {month}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    maxHeight: 450,
    elevation: 10,
  },
  modalWeb: {
    maxWidth: 360,
    alignSelf: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a365d',
    marginBottom: 10,
    textAlign: 'center',
  },
  item: {
    paddingVertical: 10,
    borderBottomColor: '#e9ecef',
    borderBottomWidth: 1,
  },
  monthText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#333',
  },
  activeMonth: {
    fontWeight: 'bold',
    color: '#1a365d',
  },
  closeButton: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f1f3f5',
  },
  closeButtonText: {
    textAlign: 'center',
    fontWeight: '600',
    color: '#495057',
  },
});
