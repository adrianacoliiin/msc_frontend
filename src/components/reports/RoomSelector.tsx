import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface RoomSelectorProps {
  selectedRoom: string;
  onRoomChange: (room: string) => void;
}

const rooms = [
  'Habitación 1',
  'Habitación 2',
  'Habitación 3',
  'Sala de estar',
  'Cocina',
  'Baño principal',
];

export default function RoomSelector({ selectedRoom, onRoomChange }: RoomSelectorProps) {
  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleRoomSelect = (room: string) => {
    onRoomChange(room);
    setIsModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.selector}
        onPress={() => setIsModalVisible(true)}
      >
        <Text style={styles.selectorText}>{selectedRoom}</Text>
        <Ionicons name="chevron-down" size={20} color="#fff" />
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <FlatList
              data={rooms}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.roomOption,
                    selectedRoom === item && styles.selectedRoomOption
                  ]}
                  onPress={() => handleRoomSelect(item)}
                >
                  <Text style={[
                    styles.roomOptionText,
                    selectedRoom === item && styles.selectedRoomOptionText
                  ]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  selector: {
    backgroundColor: '#1a365d',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minWidth: 150,
  },
  selectorText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    marginRight: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 8,
    minWidth: 200,
    maxHeight: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  roomOption: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginVertical: 2,
  },
  selectedRoomOption: {
    backgroundColor: '#1a365d',
  },
  roomOptionText: {
    fontSize: 16,
    color: '#333',
  },
  selectedRoomOptionText: {
    color: '#fff',
    fontWeight: '500',
  },
});