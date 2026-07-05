/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ArrowLeft, Utensils, Bus, Zap, ShoppingBag, Clapperboard, Search, Filter, Banknote, Plus } from 'lucide-react';
import { Expense, Movement } from '../types';
import { formatCOP } from '../utils';

const categoryIcons = {
  'Alimentación': <Utensils className="w-5 h-5" />,
  'Transporte': <Bus className="w-5 h-5" />,
  'Servicios públicos': <Zap className="w-5 h-5" />,
  'Ropa y compras': <ShoppingBag className="w-5 h-5" />,
  'Entretenimiento': <Clapperboard className="w-5 h-5" />,
};

const categoryColors: Record<string, string> = {
  'Alimentación': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  'Transporte': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  'Servicios públicos': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  'Ropa y compras': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  'Entretenimiento': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
};

const incomeIcon = <Banknote className="w-5 h-5" />;

interface Props {
  expenses: Movement[];
  onBack: () => void;
  onSelectExpense: (expense: Expense) => void;
  onRegister: () => void;
}

export default function MovementsView({ expenses, onBack, onSelectExpense, onRegister }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Todos los Movimientos</h2>
            <p className="text-slate-500 text-sm font-medium">Historial completo del mes</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar movimiento..."
              className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-3 pl-11 pr-4 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-orange-500/50 transition-colors"
            />
          </div>
          <button className="p-3 bg-slate-900/50 border border-slate-800 rounded-2xl text-slate-500 hover:text-white transition-colors">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="bg-slate-900/40 rounded-[2rem] border border-slate-800 shadow-xl overflow-hidden min-h-[400px] flex flex-col">
        {expenses.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-6">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center text-slate-600">
              <Plus className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white">Tus gastos van a vivir aquí</h3>
              <p className="text-slate-500 text-sm max-w-xs mx-auto">Cada vez que pagues algo, lo registras y aparece en esta lista</p>
            </div>
            <button 
              onClick={onRegister}
              className="px-6 py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-orange-900/20 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Registrar gasto
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {expenses.map((movement, index) => {
              const isIncome = movement.type === 'income';
              return (
                <motion.div
                  key={movement.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => !isIncome && onSelectExpense(movement as Expense)}
                  className={`flex items-center justify-between p-6 hover:bg-slate-800/40 transition-colors ${isIncome ? 'cursor-default' : 'cursor-pointer'} group`}
                >
                  <div className="flex items-center gap-6">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg border transition-transform group-hover:scale-110 duration-300 ${
                      isIncome 
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                        : categoryColors[(movement as Expense).category]
                    }`}>
                      {isIncome ? incomeIcon : categoryIcons[(movement as Expense).category as keyof typeof categoryIcons]}
                    </div>
                    <div>
                      <p className={`font-bold text-slate-200 text-lg leading-tight transition-colors ${!isIncome && 'group-hover:text-orange-500'}`}>
                        {movement.description}
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{movement.category}</span>
                        <span className="w-1 h-1 bg-slate-700 rounded-full" />
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">
                          {new Date(movement.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}, {movement.time || '04:20 PM'} {isIncome && '• Ingreso'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-xl font-mono tracking-tighter ${isIncome ? 'text-emerald-500' : 'text-white'}`}>
                      {isIncome ? '+' : '-'}{formatCOP(movement.amount).replace('COP', '').trim()}
                    </p>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">COP</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
