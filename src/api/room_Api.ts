import { DEVICES_URL } from '@env';

const BASE_URL = `${DEVICES_URL}/api/rooms`;

export const getRooms = async (token) => {
  const res = await fetch(BASE_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return await res.json();
};

export const createRoom = async (token, roomData) => {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(roomData),
  });
  return await res.json();
};

export const updateRoom = async (token: string, roomId: string, name: string) => {
  const res = await fetch(`${DEVICES_URL}/api/rooms/${roomId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });
  return await res.json();
};

export const deleteRoom = async (token: string, roomId: string) => {
  const res = await fetch(`${DEVICES_URL}/api/rooms/${roomId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return await res.json();
};

export const getDevicesByRoom = async (token: string, roomId: string) => {
  const res = await fetch(`${DEVICES_URL}/api/devices/room/${roomId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return await res.json();
};
