import axios from 'axios'

const API_BASE_URL = 'http://localhost:3000/api';

export const getDevices = async () => {
    const response = await axios.get(`${API_BASE_URL}/devices`);
    return response.data;
};

export const updateDevice = async (deviceId, updates) => {
    const response = await axios.put(`${API_BASE_URL}/devices/${deviceId}`, updates);
    return response.data;
}; 

