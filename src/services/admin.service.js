import api from './api';

const getAllClients = async () => {
    const response = await api.get('/admin/clients');
    return response.data;
};

const blockClient = async (id) => {
    const response = await api.post(`/admin/block/${id}`);
    return response.data;
};

const unblockClient = async (id) => {
    const response = await api.post(`/admin/unblock/${id}`);
    return response.data;
};

const getAllUsers = async () => {
    const response = await api.get('/admin/users');
    return response.data;
};

const deleteUser = async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
}

const createAdmin = async (username, password) => {
    // We will use the generic signup endpoint but maybe we need a special one?
    // Actually, let's make a new endpoint in AdminController to create admins.
    const response = await api.post('/admin/create-admin', { username, password });
    return response.data;
}

const assignClient = async (clientId, username) => {
    const response = await api.post(`/admin/assign/${clientId}/${username}`);
    return response.data;
};

const adminService = {
    getAllClients,
    blockClient,
    unblockClient,
    assignClient,
    getAllUsers,
    deleteUser,
    createAdmin
};

export default adminService;
