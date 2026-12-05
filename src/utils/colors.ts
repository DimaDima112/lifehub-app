import type { ThemeColor } from '../store/types';

export const colorMap: Record<ThemeColor, { bg: string; text: string; border: string; hex: string; label: string }> = {
  blue:   { bg: 'bg-blue-100',   text: 'text-blue-700',   border: 'border-blue-400',   hex: '#3b82f6', label: 'Синий' },
  green:  { bg: 'bg-green-100',  text: 'text-green-700',  border: 'border-green-400',  hex: '#22c55e', label: 'Зелёный' },
  red:    { bg: 'bg-red-100',    text: 'text-red-700',    border: 'border-red-400',    hex: '#ef4444', label: 'Красный' },
  yellow: { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-400', hex: '#eab308', label: 'Жёлтый' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-400', hex: '#a855f7', label: 'Фиолетовый' },
  orange: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-400', hex: '#f97316', label: 'Оранжевый' },
  pink:   { bg: 'bg-pink-100',   text: 'text-pink-700',   border: 'border-pink-400',   hex: '#ec4899', label: 'Розовый' },
  teal:   { bg: 'bg-teal-100',   text: 'text-teal-700',   border: 'border-teal-400',   hex: '#14b8a6', label: 'Бирюзовый' },
  indigo: { bg: 'bg-indigo-100', text: 'text-indigo-700', border: 'border-indigo-400', hex: '#6366f1', label: 'Индиго' },
  brown:  { bg: 'bg-amber-100',  text: 'text-amber-700',  border: 'border-amber-400',  hex: '#78350f', label: 'Коричневый' },
};
