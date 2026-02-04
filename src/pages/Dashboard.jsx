import React, { useEffect, useState } from 'react';
import clientService from '../services/client.service';
import Navbar from '../components/Navbar';
import { toast } from 'react-toastify';
import { Plus, CheckCircle, XCircle, Copy } from 'lucide-react';

const Dashboard = () => {
    const [clients, setClients] = useState([]);
    const [showCreate, setShowCreate] = useState(false);
    const [newClient, setNewClient] = useState({ appName: '', rateLimit: 60 });

    useEffect(() => {
        fetchClients();
    }, []);

    const fetchClients = async () => {
        try {
            const data = await clientService.getMyClients();
            setClients(data);
        } catch (error) {
            toast.error('Failed to fetch clients');
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await clientService.createClient(newClient.appName, newClient.rateLimit);
            toast.success('Client created successfully');
            setNewClient({ appName: '', rateLimit: 60 });
            setShowCreate(false);
            fetchClients();
        } catch (error) {
            toast.error('Failed to create client');
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.info('Copied to clipboard!');
    };

    return (
        <div>
            <Navbar />
            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h1 className="heading-gradient" style={{ fontSize: '2rem' }}>My Applications</h1>
                    <button className="btn-primary" onClick={() => setShowCreate(!showCreate)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Plus size={20} /> New App
                    </button>
                </div>

                {showCreate && (
                    <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Create New Application</h3>
                        <form onSubmit={handleCreate} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            <div style={{ flex: 1 }}>
                                <input
                                    className="input-field"
                                    placeholder="App Name"
                                    value={newClient.appName}
                                    onChange={e => setNewClient({ ...newClient, appName: e.target.value })}
                                    required
                                />
                            </div>
                            <div style={{ width: '150px' }}>
                                <input
                                    className="input-field"
                                    type="number"
                                    placeholder="Rate Limit"
                                    value={newClient.rateLimit}
                                    onChange={e => setNewClient({ ...newClient, rateLimit: parseInt(e.target.value) })}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn-primary">Create</button>
                        </form>
                    </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                    {clients.map(client => (
                        <div key={client.id} className="glass-panel" style={{ padding: '1.5rem', position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: '600' }}>{client.clientName}</h3>
                                <span style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.25rem',
                                    fontSize: '0.8rem',
                                    padding: '4px 8px',
                                    borderRadius: '12px',
                                    background: client.blocked ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)',
                                    color: client.blocked ? '#ef4444' : '#22c55e'
                                }}>
                                    {client.blocked ? <XCircle size={14} /> : <CheckCircle size={14} />}
                                    {client.blocked ? 'Blocked' : 'Active'}
                                </span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div>
                                    <label className="label">API Key</label>
                                    <div className="input-field" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{client.apiKey}</span>
                                        <button onClick={() => copyToClipboard(client.apiKey)} style={{ color: 'var(--text-secondary)' }}>
                                            <Copy size={16} />
                                        </button>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '2rem' }}>
                                    <div>
                                        <label className="label">Rate Limit</label>
                                        <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{client.rateLimit} <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>req/min</span></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {clients.length === 0 && !showCreate && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                            No applications found. Create one to get started!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
