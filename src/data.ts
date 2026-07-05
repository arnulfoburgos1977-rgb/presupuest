/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BudgetSummary, DailyExpense, Expense } from './types';

export const BUDGET_DATA: BudgetSummary = {
  monthlyBudget: 3500000,
  totalSpent: 2150000,
  availableBalance: 1350000,
  spentPercentage: (2150000 / 3500000) * 100,
};

export const RECENT_EXPENSES: Expense[] = [
  {
    id: '1',
    amount: 45000,
    category: 'Alimentación',
    date: '2026-07-04',
    time: '12:30 PM',
    description: 'Almuerzo ejecutivo',
  },
  {
    id: '2',
    amount: 12000,
    category: 'Transporte',
    date: '2026-07-03',
    time: '08:15 AM',
    description: 'Recarga Transmilenio',
  },
  {
    id: '3',
    amount: 280000,
    category: 'Servicios públicos',
    date: '2026-07-01',
    time: '10:00 AM',
    description: 'Pago Energía Enel',
  },
  {
    id: '4',
    amount: 65000,
    category: 'Entretenimiento',
    date: '2026-06-28',
    time: '07:45 PM',
    description: 'Cine y palomitas',
  },
  {
    id: '5',
    amount: 32000,
    category: 'Alimentación',
    date: '2026-06-27',
    time: '08:30 PM',
    description: 'Cena rápida',
  },
  {
    id: '6',
    amount: 150000,
    category: 'Ropa y compras',
    date: '2026-06-25',
    time: '03:20 PM',
    description: 'Camiseta deportiva',
  },
  {
    id: '7',
    amount: 8500,
    category: 'Transporte',
    date: '2026-06-24',
    time: '09:00 AM',
    description: 'Pasaje bus',
  },
];

export const DAILY_EXPENSES: DailyExpense[] = [
  { day: 1, amount: 280000 },
  { day: 3, amount: 15000 },
  { day: 5, amount: 45000 },
  { day: 7, amount: 120000 },
  { day: 10, amount: 35000 },
  { day: 12, amount: 25000 },
  { day: 15, amount: 500000 },
  { day: 18, amount: 85000 },
  { day: 20, amount: 12000 },
  { day: 22, amount: 45000 },
  { day: 25, amount: 210000 },
  { day: 28, amount: 65000 },
  { day: 30, amount: 45000 },
];
