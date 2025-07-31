import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import EditFieldModal from '../modales/profile/EditfieldModal';
import EditUserModal from '../modales/profile/Edit_user';
import ConfirmLogoutModal from '../modales/profile/Confirm_Logout';
import { useAuth } from '../../context/Auth_Context';
import { USERS_URL } from '@env';
import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';
import Logout_Modal from '../modales/profile/Logout_Modal';
import Toast from 'react-native-toast-message';

interface User {
  id: string;
  email: string;
  role: 'admin' | 'tech' | 'user';
  createdAt: string;
  updatedAt: string;
  name?: string | null;
  last_name?: string | null;
  status?: string | null;
}

export default function Profile() {
  const { logout, token } = useAuth();
  const navigation = useNavigation<any>();
  const [profile, setProfile] = useState<User | null>(null);
  const [users, setUsers] = useState<User[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [fieldToEdit, setFieldToEdit] = useState<'name' | 'password' | 'last_name'| 'email'|null>(null);
  const [editUserModalVisible, setEditUserModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${USERS_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setProfile(json.data);

      if (json.data.role === 'admin') {
        const allUsersRes = await fetch(`${USERS_URL}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const allUsersJson = await allUsersRes.json();
        setUsers(allUsersJson.data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handle_Logout = async () => {
    if (Platform.OS === 'web') {
      localStorage.removeItem('userToken');
      localStorage.removeItem('userInfo');
    } else {
      await SecureStore.deleteItemAsync('userToken');
      await SecureStore.deleteItemAsync('userInfo');
    }

    logout();

    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });

                  Toast.show({
                    type: 'success',
                    text1: 'Nos vemos pronto 0_0',
                    text2: 'Has cerrado session con exito',
                    position: 'top',
                  });
  };

  const openEditUserModal = (user: User) => {
    setSelectedUser(user);
    setEditUserModalVisible(true);
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading || !profile)
    return <ActivityIndicator style={{ marginTop: 40 }} size="large" />;

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} style={styles.scrollView}>
      <View style={styles.headerRow}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
        <Text style={styles.title}>Mi Perfil</Text>
        {isMobile && (
        <TouchableOpacity onPress={() => setShowLogoutModal(true)} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
        )}
      </View>

      <View style={styles.row}>
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Nombre</Text>
          <View style={styles.lineField}>
            <Text style={styles.lineText}>{profile.name || ''}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => { setFieldToEdit('name'); setModalVisible(true); }}>
          <Ionicons name="create-outline" size={20} color="#203D7F" />
        </TouchableOpacity>
      </View>

      {/*Aqui va el last name*/ }

      <View style={styles.row}>
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Apellidos</Text>
          <View style={styles.lineField}>
            <Text style={styles.lineText}>{profile.last_name || ''}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => { setFieldToEdit('last_name'); setModalVisible(true); }}>
          <Ionicons name="create-outline" size={20} color="#203D7F" />
        </TouchableOpacity>
      </View>




        {/*Aqui va el last name*/ }

      <View style={styles.row}>
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Email</Text>
          <View style={styles.lineField}>
            <Text style={styles.lineText}>{profile.email || ''}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => { setFieldToEdit('email'); setModalVisible(true); }}>
          <Ionicons name="create-outline" size={20} color="#203D7F" />
        </TouchableOpacity>
      </View>



      <View style={styles.row}>
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Contraseña</Text>
          <View style={styles.lineField}>
            <Text style={styles.lineText}>********</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => { setFieldToEdit('password'); setModalVisible(true); }}>
          <Ionicons name="create-outline" size={20} color="#203D7F" />
        </TouchableOpacity>
      </View>

      {profile.role === 'admin' && users && (
        <View style={{ marginTop: 40, minWidth: 300 }}>
          <Text style={styles.title}>Usuarios Registrados</Text>
          <View style={{ marginBottom: 40 }}></View>

          {!isMobile && (
            <View style={{ backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <View style={[styles.tableHeader, { backgroundColor: '#f4f6f8' }]}>
                <Text style={[styles.col, styles.th]}>Nombre</Text>
                <Text style={[styles.col, styles.th]}>Apellidos</Text>
                <Text style={[styles.col, styles.th]}>Correo</Text>
                <Text style={[styles.col, styles.th]}>Rol</Text>
                <Text style={[styles.col, styles.th]}>Estatus</Text>
                <Text style={[styles.col, styles.th]}>Editar</Text>
              </View>

              {users.map((user, index) => (
                <View
                  key={user.id}
                  style={[styles.tableRow, index % 2 === 0 ? styles.rowEven : styles.rowOdd]}
                >
                  <Text style={styles.col}>{user.name ?? ''}</Text>
                  <Text style={styles.col}>{user.last_name ?? ''}</Text>
                  <Text style={styles.col}>{user.email}</Text>
                  <Text style={styles.col}>{user.role}</Text>
                  <Text style={[styles.col, {
                                            backgroundColor:
                                              user.status === 'active'
                                                ? '#D3F9D8'
                                                : user.status === 'rejected'
                                                ? '#FFE0E0'
                                                : '#F0F0F0',
                                            paddingVertical: 4,
                                            paddingHorizontal: 'auto',
                                            borderRadius: 12,
                                            textAlign:'center',
                                          }]}> {user.status ?? ''} </Text>
                  <Text style={styles.col}>
                    <TouchableOpacity onPress={() => openEditUserModal(user)}>
                      <Ionicons name="create-outline" size={18} color="#203D7F" />
                    </TouchableOpacity>
                  </Text>
                </View>
              ))}
            </View>
          )}

          {isMobile && (
            <View style={{ marginTop: 20 }}>
              {users.map((user) => (
                <View key={user.id} style={styles.card}>
                  <Text style={styles.cardTitle}>
                    {user.name ?? ''} {user.last_name ?? ''}
                  </Text>
                  <Text style={styles.cardText}>{user.email}</Text>

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                    <View
                      style={{
                        backgroundColor: '#E0E8F9',
                        paddingVertical: 4,
                        paddingHorizontal: 10,
                        borderRadius: 12,
                      }}
                    >
                      <Text style={{ color: '#203D7F', fontWeight: '600' }}>{user.role}</Text>
                    </View>

                    <View
                      style={{
                        backgroundColor:
                          user.status === 'active'
                            ? '#D3F9D8'
                            : user.status === 'rejected'
                            ? '#FFE0E0'
                            : '#F0F0F0',
                        paddingVertical: 4,
                        paddingHorizontal: 10,
                        borderRadius: 12,
                      }}
                    >
                      <Text
                        style={{
                          color:
                            user.status === 'active'
                              ? '#2E7D32'
                              : user.status === 'rejected'
                              ? '#C62828'
                              : '#555',
                          fontWeight: '600',
                        }}
                      >
                        {user.status ?? 'N/A'}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={() => openEditUserModal(user)}
                    style={{ marginTop: 10, alignSelf: 'flex-start' }}
                  >
                    <Ionicons name="create-outline" size={20} color="#203D7F" style={{marginLeft:'92%'}}/>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      <EditFieldModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        field={fieldToEdit}
        currentName={profile.name || ''}
        token={token}
        onUpdate={fetchProfile}
      />

      {selectedUser && (
        <EditUserModal
          visible={editUserModalVisible}
          onClose={() => setEditUserModalVisible(false)}
          user={selectedUser}
          token={token}
          onUserUpdated={(updatedUser) => {
            setUsers(prev =>
              prev ? prev.map(u => (u.id === updatedUser.id ? updatedUser : u)) : []
            );
            setEditUserModalVisible(false);
          }}
        />
      )}

      <ConfirmLogoutModal
        visible={showLogoutModal}
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={handle_Logout}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    padding: 20,
    alignSelf: 'center',
    minWidth: '100%',
    paddingBottom: 100,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    paddingTop: 15,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 10,
  },
  logoutBtn: {
    padding: 8,
    marginTop: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#203D7F',
  },
  logoutText: {
    color: '#1a365d',
    fontWeight: '600',
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  lineField: {
    height: 40,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    justifyContent: 'center',
  },
  lineText: {
    fontSize: 16,
    color: '#333',
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    textAlign:'center'
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'stretch',
  },
  col: {
    flex: 1,
    textAlign:'center'
  },
  th: {
    fontWeight: 'bold',
    color: '#444',

    justifyContent:'center'
  },
  rowEven: {
    backgroundColor: '#ffffff',
  },
  rowOdd: {
    backgroundColor: '#f8f9fa',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cardText: {
    fontSize: 14,
    marginBottom: 2,
    color: '#444',
  },
});
