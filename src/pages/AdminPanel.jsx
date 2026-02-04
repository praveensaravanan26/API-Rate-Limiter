import React, { useEffect, useState } from 'react';
import adminService from '../services/admin.service';
import Navbar from '../components/Navbar';
import { toast } from 'react-toastify';
import { Ban, CheckCircle } from 'lucide-react';

const AdminPanel = () => {
    const [clients, setClients] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [users, setUsers] = useState([]);

    useEffect(() => {
        fetchClients();
        fetchUsers();
    }, []);

    const fetchClients = async () => {
        try {
            const data = await adminService.getAllClients();
            setClients(data);
        } catch (error) {
            toast.error('Failed to fetch clients');
        }
    };

    const fetchUsers = async () => {
        try {
            const data = await adminService.getAllUsers();
            setUsers(data);
        } catch (error) {
            toast.error('Failed to fetch users');
        }
    };

    const handleBlock = async (id) => {
        try {
            await adminService.blockClient(id);
            toast.warning('Client blocked');
            fetchClients();
        } catch (error) {
            toast.error('Failed to block client');
        }
    };

    const handleUnblock = async (id) => {
        try {
            await adminService.unblockClient(id);
            toast.success('Client unblocked');
            fetchClients();
        } catch (error) {
            toast.error('Failed to unblock client');
        }
    };

    const handleAssign = async (clientId, username) => {
        try {
            await adminService.assignClient(clientId, username);
            toast.success(`Client assigned to ${username}`);
            fetchClients();
        } catch (error) {
            toast.error('Failed to assign client (User may not exist)');
        }
    };

    const handleDeleteUser = async (id) => {
        try {
            await adminService.deleteUser(id);
            toast.success('User removed');
            fetchUsers();
            fetchClients(); // Refresh clients as well since some might have been owned by the deleted user
        } catch (error) {
            toast.error('Failed to remove user');
        }
    };

    const filteredClients = clients.filter(c =>
        c.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.owner?.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <Navbar />
            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
                <h1 className="heading-gradient" style={{ fontSize: '2rem', marginBottom: '2rem' }}>Admin Control Panel</h1>

                <div style={{ marginBottom: '2rem' }}>
                    <input
                        className="input-field"
                        placeholder="Search clients or owners..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ maxWidth: '400px' }}
                    />
                </div>

                <div className="glass-panel" style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                        <thead>
                            <tr style={{ background: '#f9fafb', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>Client ID</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>App Name</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>Owner</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>Rate Limit</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>Status</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredClients.map(client => (
                                <tr key={client.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '1rem' }}>{client.id}</td>
                                    <td style={{ padding: '1rem', fontWeight: '500' }}>{client.clientName}</td>
                                    <td style={{ padding: '1rem' }}>{client.owner?.username || 'Unknown'}</td>
                                    <td style={{ padding: '1rem' }}>{client.rateLimit}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem',
                                            background: client.blocked ? '#ef4444' : '#22c55e',
                                            color: 'white'
                                        }}>
                                            {client.blocked ? 'Blocked' : 'Active'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', gap: '5px' }}>
                                            {client.blocked ? (
                                                <button
                                                    onClick={() => handleUnblock(client.id)}
                                                    className="btn-primary"
                                                    style={{ background: '#22c55e', fontSize: '0.85rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                                                >
                                                    <CheckCircle size={14} /> Unblock
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleBlock(client.id)}
                                                    className="btn-danger"
                                                    style={{ fontSize: '0.85rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                                                >
                                                    <Ban size={14} /> Block
                                                </button>
                                            )}
                                            <button
                                                onClick={() => {
                                                    const username = prompt(`Assign ${client.clientName} to new owner (enter username):`, "");
                                                    if (username) handleAssign(client.id, username);
                                                }}
                                                className="btn-primary"
                                                style={{ fontSize: '0.85rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '4px', background: '#3b82f6' }}
                                            >
                                                Assign
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredClients.length === 0 && (
                                <tr>
                                    <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        No clients found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>



                <h2 className="heading-gradient" style={{ fontSize: '1.5rem', marginTop: '3rem', marginBottom: '1.5rem' }}>Registered Users</h2>
                <div className="glass-panel" style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '400px' }}>
                        <thead>
                            <tr style={{ background: '#f9fafb', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>ID</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>Username</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>Role</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '1rem' }}>{u.id}</td>
                                    <td style={{ padding: '1rem', fontWeight: 'bold' }}>{u.username}</td>
                                    <td style={{ padding: '1rem' }}>{u.role.name}</td>
                                    <td style={{ padding: '1rem' }}>
                                        {u.role.name !== 'ADMIN' && (
                                            <button
                                                onClick={() => {
                                                    if (window.confirm('Are you sure you want to delete this user?')) {
                                                        handleDeleteUser(u.id);
                                                    }
                                                }}
                                                className="btn-danger"
                                                style={{ fontSize: '0.8rem', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminPanel;
