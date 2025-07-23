import { DEVICES_URL } from '@env';

const BASE_URL = `${DEVICES_URL}/api/rooms`;

export const getRooms = async (token: string) => {
  const res = await fetch(BASE_URL, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return await res.json();
};

export const createRoom = async (token: string, roomData: any) => {
  const res = await fetch(`${BASE_URL}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(roomData),
  });

  return await res.json();
};

// Nueva función para obtener dispositivos por habitación
export const getDevicesByRoom = async (token: string, roomId: string) => {
  const res = await fetch(`${DEVICES_URL}/api/devices/room/${roomId}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return await res.json();
};