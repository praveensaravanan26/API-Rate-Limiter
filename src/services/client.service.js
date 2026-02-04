import api from './api';

const createClient = async (appName, rateLimit) => {
    const response = await api.post('/client/create', { appName, rateLimit });
    return response.data;
};

const getMyClients = async () => {
    const response = await api.get('/client/me');
    return response.data;
};

const clientService = {
    createClient,
    getMyClients
};

export default clientService;
