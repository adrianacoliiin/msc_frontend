import { DEVICES_URL } from '@env';

const ROOMS_BASE = `${DEVICES_URL}/api/rooms`;
const DEVICES_BASE = `${DEVICES_URL}/api/devices`;

export type RoomData = { name: string; [key: string]: any };

export const getRooms = async (token: string) => {
  const res = await fetch(ROOMS_BASE, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const createRoom = async (token: string, roomData: RoomData) => {
  const res = await fetch(ROOMS_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(roomData),
  });
  return res.json();
};

export const updateRoom = async (token: string, roomId: string, name: string) => {
  const res = await fetch(`${ROOMS_BASE}/${roomId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });
  return res.json();
};

export const deleteRoom = async (token: string, roomId: string) => {
  const res = await fetch(`${ROOMS_BASE}/${roomId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const getDevicesByRoom = async (token: string, roomId: string) => {
  const res = await fetch(`${DEVICES_BASE}/room/${roomId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};
