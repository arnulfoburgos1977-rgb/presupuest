/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ViewType = 'dashboard' | 'movements' | 'detail' | 'register' | 'register_income';

export interface Expense {
  id: string;
  amount: number;
  category: 'Alimentación' | 'Transporte' | 'Servicios públicos' | 'Ropa y compras' | 'Entretenimiento';
  date: string;
  description: string;
  time?: string;
  type?: 'expense';
}

export interface Income {
  id: string;
  amount: number;
  category: 'Salario' | 'Trabajo independiente' | 'Negocio' | 'Inversiones' | 'Regalo' | 'Bonificación' | 'Reembolso' | 'Otro';
  description: string;
  date: string;
  paymentMethod: 'Efectivo' | 'Cuenta bancaria' | 'Nequi' | 'Daviplata' | 'Tarjeta' | 'Otro';
  observations?: string;
  time?: string;
  type: 'income';
}

export type Movement = Expense | Income;

export interface DailyExpense {
  day: number;
  amount: number;
}

export interface BudgetSummary {
  monthlyBudget: number;
  totalSpent: number;
  availableBalance: number;
  spentPercentage: number;
}
