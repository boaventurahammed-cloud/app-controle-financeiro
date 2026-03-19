import React, { createContext, useContext, useState, useEffect } from 'react';
import uuid from 'react-native-uuid';
import { saveTransactions, getTransactions } from '../utils/storage';
import { getMonthKey, getTodayISO } from '../utils/dateUtils';

const FinanceContext = createContext();

export const INCOME_CATEGORIES = [
  { id: 'salario', label: 'Salário', icon: 'briefcase', color: '#4CAF50' },
  { id: 'vendas', label: 'Vendas', icon: 'cart', color: '#2196F3' },
  { id: 'servicos', label: 'Serviços', icon: 'construct', color: '#FF9800' },
  { id: 'freelance', label: 'Freelance', icon: 'laptop', color: '#9C27B0' },
  { id: 'investimentos', label: 'Investimentos', icon: 'trending-up', color: '#00BCD4' },
  { id: 'outros_entrada', label: 'Outros', icon: 'add-circle', color: '#607D8B' },
];

export const EXPENSE_CATEGORIES = [
  { id: 'alimentacao', label: 'Alimentação', icon: 'restaurant', color: '#F44336' },
  { id: 'transporte', label: 'Transporte', icon: 'car', color: '#E91E63' },
  { id: 'saude', label: 'Saúde', icon: 'medical', color: '#FF5722' },
  { id: 'educacao', label: 'Educação', icon: 'school', color: '#3F51B5' },
  { id: 'lazer', label: 'Lazer', icon: 'game-controller', color: '#009688' },
  { id: 'moradia', label: 'Moradia', icon: 'home', color: '#795548' },
  { id: 'vestuario', label: 'Vestuário', icon: 'shirt', color: '#FF4081' },
  { id: 'contas', label: 'Contas/Boletos', icon: 'receipt', color: '#FFC107' },
  { id: 'outros_saida', label: 'Outros', icon: 'remove-circle', color: '#9E9E9E' },
];

export const FinanceProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const stored = await getTransactions();
      setTransactions(stored);
    } catch (e) {
      console.log('Erro ao carregar transações:', e);
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async (transaction) => {
    const newTransaction = {
      id: uuid.v4(),
      ...transaction,
      createdAt: new Date().toISOString(),
    };
    const updated = [newTransaction, ...transactions];
    setTransactions(updated);
    await saveTransactions(updated);
    return newTransaction;
  };

  const deleteTransaction = async (id) => {
    const updated = transactions.filter((t) => t.id !== id);
    setTransactions(updated);
    await saveTransactions(updated);
  };

  const editTransaction = async (id, data) => {
    const updated = transactions.map((t) =>
      t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t
    );
    setTransactions(updated);
    await saveTransactions(updated);
  };

  const getByMonth = (year, month) => {
    return transactions.filter((t) => {
      const d = new Date(t.date);
      return d.getFullYear() === year && d.getMonth() === month;
    });
  };

  const getByDay = (dateISO) => {
    return transactions.filter((t) => t.date.split('T')[0] === dateISO.split('T')[0]);
  };

  const getMonthlyBalance = (year, month) => {
    const list = getByMonth(year, month);
    const income = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  };

  const getTotalBalance = () => {
    const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  };

  const getYearlyData = () => {
    const year = new Date().getFullYear();
    const months = [];
    for (let i = 0; i < 12; i++) {
      const data = getMonthlyBalance(year, i);
      months.push(data);
    }
    return months;
  };

  const getCategoryTotals = (type, year, month) => {
    const list = month !== undefined ? getByMonth(year, month) : transactions;
    const filtered = list.filter((t) => t.type === type);
    const totals = {};
    filtered.forEach((t) => {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    });
    return totals;
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        loading,
        addTransaction,
        deleteTransaction,
        editTransaction,
        getByMonth,
        getByDay,
        getMonthlyBalance,
        getTotalBalance,
        getYearlyData,
        getCategoryTotals,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be inside FinanceProvider');
  return ctx;
};
