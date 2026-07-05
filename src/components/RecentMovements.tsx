/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Utensils, Bus, Zap, ShoppingBag, Clapperboard, ChevronRight, Plus, Banknote } from 'lucide-react';
import { Expense, Movement } from '../types';
import { formatCOP } from '../utils';

const categoryIcons = {
  'Alimentación': <Utensils className="w-5 h-5" />,
  'Transporte': <Bus className="w-5 h-5" />,
  'Servicios públicos': <Zap className="w-5 h-5" />,
  'Ropa y compras': <ShoppingBag className="w-5 h-5" />,
  'Entretenimiento': <Clapperboard className="w-5 h-5" />,
};

const incomeIcon = <Banknote className="w-5 h-5" />;

interface Props {
  onSeeMore: () => void;
  onSelectExpense: (expense: Expense) => void;
  onRegister: () => void;
  expenses: Movement[];
}

export default function RecentMovements({ onSeeMore, onSelectExpense, onRegister, expenses }: Props) {
  const topMovements = expenses.slice(0, 5);

  return (
    <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-xl h-full flex flex-col">
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">Últimos Movimientos</h3>
          <p className="text-slate-500 text-xs font-medium mt-0.5">Actividad reciente</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onRegister}
          className="bg-orange-600 hover:bg-orange-500 text-white p-3 rounded-2xl shadow-lg shadow-orange-900/20 transition-colors"
          title="Registrar nuevo gasto"
        >
          <Plus className="w-5 h-5" />
        </motion.button>
      </div>

      <div className="flex flex-col gap-6">
        {topMovements.map((movement, index) => {
          const isIncome = movement.type === 'income';
          return (
            <motion.div
              key={movement.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => !isIncome && onSelectExpense(movement as Expense)}
              className={`flex items-center justify-between group ${isIncome ? 'cursor-default' : 'cursor-pointer'}`}
            >
              <div className="flex items-center gap-5">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg border transition-all duration-300 group-hover:scale-105 ${
                  isIncome 
                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 group-hover:shadow-emerald-500/10' 
                    : 'bg-orange-500/10 text-orange-500 border-orange-500/20 group-hover:shadow-orange-500/10'
                }`}>
                  {isIncome ? incomeIcon : categoryIcons[(movement as Expense).category as keyof typeof categoryIcons]}
                </div>
                <div>
                  <p className={`font-bold text-slate-200 text-base leading-tight tracking-tight transition-colors ${!isIncome && 'group-hover:text-orange-500'}`}>
                    {isIncome ? movement.category : (movement as Expense).category}
                  </p>
                  <p className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-tighter">
                    {new Date(movement.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}, {movement.time || '04:20 PM'} {isIncome && '• Ingreso'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-bold text-lg font-mono tracking-tighter ${isIncome ? 'text-emerald-500' : 'text-white'}`}>
                  {isIncome ? '+' : '-'}{formatCOP(movement.amount).replace('COP', '').trim()}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-auto pt-8">
        <button 
          onClick={onSeeMore}
          className="w-full flex items-center justify-end gap-2 text-orange-600 hover:text-orange-500 font-bold text-sm transition-colors group"
        >
          Ver todos los movimientos
          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
}
