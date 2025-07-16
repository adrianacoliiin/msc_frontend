import { DEVICES_URL } from '@env';

const BASE_URL = `${DEVICES_URL}/api/devices`;

export const createDevice = async (token, data) => {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data),
  });

  return await res.json();
};

export const updateDevice = async (token, id, data) => {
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

export const deleteDevice = async (token, id) => {
  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    },
  });

  return await res.json();
};