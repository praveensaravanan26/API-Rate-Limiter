import React, { useState, useEffect } from 'react';
import clientService from '../services/client.service';
import adminService from '../services/admin.service';
import testService from '../services/test.service';
import Navbar from '../components/Navbar';
import { AuthContext } from '../context/AuthContext';
import { useContext } from 'react';
import { toast } from 'react-toastify';
import { Zap, Play, AlertTriangle } from 'lucide-react';

const TestApi = () => {
    const [clients, setClients] = useState([]);
    const [selectedKey, setSelectedKey] = useState('');
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [spamming, setSpamming] = useState(false);

    const { isAdmin } = useContext(AuthContext);

    useEffect(() => {
        fetchClients();
    }, []);

    const fetchClients = async () => {
        try {
            let data;
            if (isAdmin && isAdmin()) {
                data = await adminService.getAllClients();
            } else {
                data = await clientService.getMyClients();
            }
            setClients(data);
            if (data.length > 0) {
                setSelectedKey(data[0].apiKey);
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to fetch clients');
        }
    };

    const handleManualTest = async () => {
        setLoading(true);
        await sendRequest();
        setLoading(false);
    };

    const sendRequest = async () => {
        const timestamp = new Date().toLocaleTimeString();
        try {
            const response = await testService.testApiKey(selectedKey);
            // The backend returns a string directly, but axios might wrap it.
            // Based on TestApiController, it returns "Request Success" or "Rate Limit Exceeded" string.
            // Usually axios data is the string.

            addLog({ time: timestamp, status: 'success', message: response });
        } catch (error) {
            // If it returns 429 or similar, it might go to catch?
            // But TestApiController returns 200 OK with "Rate Limit Exceeded" text logic 
            // (Unless RateLimiterService throws an exception? The controller code looked like a ternary operator returning string).
            // So it probably returns 200 OK mostly.

            const msg = error.response?.data || error.message;
            addLog({ time: timestamp, status: 'error', message: msg });
        }
    };

    const addLog = (log) => {
        setLogs(prev => [log, ...prev].slice(0, 50));
    };

    const toggleSpam = () => {
        if (spamming) {
            setSpamming(false);
        } else {
            setSpamming(true);
        }
    };

    // Effect to handle spamming interval
    useEffect(() => {
        let interval;
        if (spamming) {
            interval = setInterval(() => {
                sendRequest();
            }, 200); // 5 requests per second
        }
        return () => clearInterval(interval);
    }, [spamming, selectedKey]);

    return (
        <div>
            <Navbar />
            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
                <h1 className="heading-gradient" style={{ fontSize: '2rem', marginBottom: '2rem' }}>API Tester</h1>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>

                    {/* Controls */}
                    <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Zap color="var(--accent-primary)" /> Configuration
                        </h3>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label className="label">Select API Client</label>
                            <select
                                className="input-field"
                                value={selectedKey}
                                onChange={e => setSelectedKey(e.target.value)}
                            >
                                {clients.map(c => (
                                    <option key={c.id} value={c.apiKey}>
                                        {c.clientName} (Limit: {c.rateLimit})
                                    </option>
                                ))}
                            </select>
                            {clients.length === 0 && (
                                <p style={{ fontSize: '0.8rem', color: 'orange', marginTop: '0.5rem' }}>
                                    You need to create an App in the Dashboard first.
                                </p>
                            )}
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                className="btn-primary"
                                onClick={handleManualTest}
                                disabled={!selectedKey || loading || spamming}
                                style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
                            >
                                <Play size={16} /> Send Request
                            </button>

                            <button
                                className={spamming ? "btn-danger" : "btn-primary"}
                                style={{
                                    background: spamming ? '#ef4444' : 'var(--bg-secondary)',
                                    border: '1px solid var(--accent-primary)',
                                    flex: 1
                                }}
                                onClick={toggleSpam}
                                disabled={!selectedKey}
                            >
                                {spamming ? 'Stop Spamming' : 'Start Spamming (Auto)'}
                            </button>
                        </div>
                    </div>

                    {/* Console Output */}
                    <div className="glass-panel" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '500px' }}>
                        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', background: '#f9fafb' }}>
                            <h3 style={{ fontSize: '1rem', fontFamily: 'monospace' }}>Console Output</h3>
                        </div>
                        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', fontFamily: 'monospace', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {logs.map((log, index) => (
                                <div key={index} style={{
                                    display: 'flex',
                                    gap: '1rem',
                                    color: log.message.includes("Success") ? '#4ade80' : '#f87171'
                                }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>[{log.time}]</span>
                                    <span>{log.message}</span>
                                </div>
                            ))}
                            {logs.length === 0 && (
                                <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Ready to test...</div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default TestApi;
