// api/notificationApi.ts
import { AUTH_URL } from '@env'; // Siguiendo tu patrón de variables de entorno

const BASE_URL = `${AUTH_URL}/auth/users`;

export interface PendingUser {
  id: string;
  email: string;
  name: string;
  last_name: string;
  role: string;
  status: string;
  createdAt: string;
}

export interface UpdateUserStatusResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    email: string;
    role: string;
    status: string;
    updatedAt: string;
  };
}

// Obtener usuarios pendientes de aprobación
export const getPendingUsers = async (token: string): Promise<PendingUser[]> => {
  console.log('API: Obteniendo usuarios pendientes...');
  console.log('URL:', `${BASE_URL}/pending`);
  
  const res = await fetch(`${BASE_URL}/pending`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
  });

  const result = await res.json();
  console.log('API Response (getPendingUsers):', result);
  
  if (!result.success) {
    console.error('Error en getPendingUsers:', result.error);
    throw new Error(result.error || 'Failed to fetch pending users');
  }

  console.log('Usuarios pendientes obtenidos:', result.data.length);
  return result.data;
};

// Actualizar estado de usuario (aprobar/rechazar)
export const updateUserStatus = async (
  token: string, 
  userId: string, 
  status: 'active' | 'rejected'
): Promise<UpdateUserStatusResponse> => {
  const url = `${BASE_URL}/${userId}/status`;
  const body = { status };
  
  console.log('API: Actualizando estado de usuario...');
  console.log('URL:', url);
  console.log('Method: PATCH');
  console.log('Body:', JSON.stringify(body, null, 2));
  console.log('Headers:', {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token ? '[TOKEN PRESENTE]' : '[TOKEN FALTANTE]'}`
  });

  try {
    const res = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(body),
    });

    console.log('Response Status:', res.status);
    console.log('Response Headers:', res.headers);

    const result = await res.json();
    console.log('API Response (updateUserStatus):', JSON.stringify(result, null, 2));
    
    if (!res.ok) {
      console.error('HTTP Error:', res.status, res.statusText);
      console.error('Response:', result);
      throw new Error(`HTTP ${res.status}: ${result.error || result.message || 'Request failed'}`);
    }
    
    if (!result.success) {
      console.error('API Error:', result.error || result.message);
      throw new Error(result.error || result.message || 'Failed to update user status');
    }

    console.log('Usuario actualizado exitosamente:', result.data);
    return result;

  } catch (error) {
    console.error('FETCH ERROR:', error);
    
    if (error instanceof TypeError) {
      console.error('Network error - verifica que el servidor esté corriendo');
      throw new Error('Error de conexión - verifica que el servidor esté corriendo');
    }
    
    throw error;
  }
};

// Obtener todos los usuarios con filtros
export const getAllUsers = async (
  token: string, 
  page: number = 1, 
  limit: number = 10, 
  status?: string
) => {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    ...(status && { status })
  });

  console.log('API: Obteniendo todos los usuarios...');
  console.log('URL:', `${BASE_URL}/users?${params}`);

  const res = await fetch(`${BASE_URL}/users?${params}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
  });

  const result = await res.json();
  console.log('API Response (getAllUsers):', result);
  
  if (!result.success) {
    console.error('Error en getAllUsers:', result.error);
    throw new Error(result.error || 'Failed to fetch users');
  }

  return result.data;
};