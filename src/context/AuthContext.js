import React, { createContext, useContext, useState, useEffect } from 'react';
import { saveUser, getUser, removeUser, getInstallDate, getDaysUntilExpiry, isTrialExpired, getSubscription } from '../utils/storage';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [trialDaysLeft, setTrialDaysLeft] = useState(5);
  const [trialExpired, setTrialExpired] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const storedUser = await getUser();
      const days = await getDaysUntilExpiry();
      const expired = await isTrialExpired();
      const sub = await getSubscription();
      setUser(storedUser);
      setTrialDaysLeft(days);
      setTrialExpired(expired);
      setIsSubscribed(sub?.active || false);
    } catch (e) {
      console.log('Erro ao carregar usuário:', e);
    } finally {
      setLoading(false);
    }
  };

  const login = async (userData) => {
    const userToSave = {
      ...userData,
      loginDate: new Date().toISOString(),
    };
    await saveUser(userToSave);
    setUser(userToSave);
    const days = await getDaysUntilExpiry();
    const expired = await isTrialExpired();
    setTrialDaysLeft(days);
    setTrialExpired(expired);
  };

  const logout = async () => {
    await removeUser();
    setUser(null);
  };

  const refreshSubscription = async () => {
    const sub = await getSubscription();
    const days = await getDaysUntilExpiry();
    const expired = await isTrialExpired();
    setIsSubscribed(sub?.active || false);
    setTrialDaysLeft(days);
    setTrialExpired(expired);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        trialDaysLeft,
        trialExpired,
        isSubscribed,
        login,
        logout,
        refreshSubscription,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
