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
  const res = await fetch(`${BASE_URL}/pending`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
  });

  const result = await res.json();
  
  if (!result.success) {
    throw new Error(result.error || 'Failed to fetch pending users');
  }

  return result.data;
};

// Actualizar estado de usuario (aprobar/rechazar)
export const updateUserStatus = async (
  token: string, 
  userId: string, 
  status: 'active' | 'rejected'
): Promise<UpdateUserStatusResponse> => {
  const res = await fetch(`${BASE_URL}/${userId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ status }),
  });

  const result = await res.json();
  
  if (!result.success) {
    throw new Error(result.error || 'Failed to update user status');
  }

  return result;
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

  const res = await fetch(`${BASE_URL}/users?${params}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
  });

  const result = await res.json();
  
  if (!result.success) {
    throw new Error(result.error || 'Failed to fetch users');
  }

  return result.data;
};