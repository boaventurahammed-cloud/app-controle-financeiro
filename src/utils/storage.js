import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USER: '@cf_user',
  TRANSACTIONS: '@cf_transactions',
  INSTALL_DATE: '@cf_install_date',
  SUBSCRIPTION: '@cf_subscription',
};

export const saveUser = async (user) => {
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
};

export const getUser = async () => {
  const data = await AsyncStorage.getItem(KEYS.USER);
  return data ? JSON.parse(data) : null;
};

export const removeUser = async () => {
  await AsyncStorage.removeItem(KEYS.USER);
};

export const saveTransactions = async (transactions) => {
  await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
};

export const getTransactions = async () => {
  const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
  return data ? JSON.parse(data) : [];
};

export const getInstallDate = async () => {
  let date = await AsyncStorage.getItem(KEYS.INSTALL_DATE);
  if (!date) {
    date = new Date().toISOString();
    await AsyncStorage.setItem(KEYS.INSTALL_DATE, date);
  }
  return new Date(date);
};

export const getSubscription = async () => {
  const data = await AsyncStorage.getItem(KEYS.SUBSCRIPTION);
  return data ? JSON.parse(data) : null;
};

export const saveSubscription = async (subscription) => {
  await AsyncStorage.setItem(KEYS.SUBSCRIPTION, JSON.stringify(subscription));
};

export const getDaysUntilExpiry = async () => {
  const subscription = await getSubscription();
  if (subscription && subscription.active) return Infinity;
  const installDate = await getInstallDate();
  const now = new Date();
  const diffMs = now - installDate;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(0, 5 - diffDays);
};

export const isTrialExpired = async () => {
  const subscription = await getSubscription();
  if (subscription && subscription.active) return false;
  const daysLeft = await getDaysUntilExpiry();
  return daysLeft <= 0;
};

export const clearAllData = async () => {
  await AsyncStorage.multiRemove([KEYS.USER, KEYS.TRANSACTIONS, KEYS.INSTALL_DATE, KEYS.SUBSCRIPTION]);
};
