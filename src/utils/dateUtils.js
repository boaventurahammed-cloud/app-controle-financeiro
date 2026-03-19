import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isToday, isSameMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const formatDate = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd/MM/yyyy', { locale: ptBR });
};

export const formatDateLong = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
};

export const formatMonthYear = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, "MMMM 'de' yyyy", { locale: ptBR });
};

export const formatShortMonth = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM', { locale: ptBR });
};

export const getTodayISO = () => {
  return new Date().toISOString().split('T')[0];
};

export const getCurrentMonthDays = () => {
  const now = new Date();
  const start = startOfMonth(now);
  const end = endOfMonth(now);
  return eachDayOfInterval({ start, end });
};

export const getMonthsOfYear = () => {
  const months = [];
  const year = new Date().getFullYear();
  for (let i = 0; i < 12; i++) {
    months.push(new Date(year, i, 1));
  }
  return months;
};

export const isSameDay = (d1, d2) => {
  if (!d1 || !d2) return false;
  const date1 = typeof d1 === 'string' ? d1.split('T')[0] : d1.toISOString().split('T')[0];
  const date2 = typeof d2 === 'string' ? d2.split('T')[0] : d2.toISOString().split('T')[0];
  return date1 === date2;
};

export const getMonthKey = (date) => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
