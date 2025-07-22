import { DEVICES_URL } from '@env';

const BASE_URL = `${DEVICES_URL}/api/devices`;

export const registerDevice = async (token: string, data: any) => {
  const res = await fetch(`${BASE_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data),
  });

  return await res.json();
};

export const createDevice = async (token: string, data: any) => {
  const res = await fetch(`${BASE_URL}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data),
  });

  return await res.json();
};


export const updateDevice = async (token: string, id: string, data: any) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data),
  });

  return await res.json();
};

export const deleteDevice = async (token: string, id: string) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    },
  });

  return await res.json();
};
