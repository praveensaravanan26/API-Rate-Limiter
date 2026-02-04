import React, { createContext, useState, useEffect } from 'react';
import authService from '../services/auth.service';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const user = authService.getCurrentUser();
        if (user) {
            setCurrentUser(user);
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        const data = await authService.login(username, password);
        setCurrentUser({ username: data.username, roles: data.roles });
        return data;
    };

    const logout = () => {
        authService.logout();
        setCurrentUser(null);
    };

    const register = async (username, password, role) => {
        return await authService.signup(username, password, role);
    };

    const isAdmin = () => {
        return currentUser?.roles?.some(r => r.authority === 'ROLE_ADMIN' || r === 'ROLE_ADMIN');
    };

    return (
        <AuthContext.Provider value={{ currentUser, login, logout, register, isAdmin, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
