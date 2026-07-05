/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ArrowLeft, Utensils, Bus, Zap, ShoppingBag, Clapperboard, Calendar, Clock, Tag, CreditCard } from 'lucide-react';
import { Expense } from '../types';
import { formatCOP } from '../utils';

const categoryIcons = {
  'Alimentación': <Utensils className="w-6 h-6" />,
  'Transporte': <Bus className="w-6 h-6" />,
  'Servicios públicos': <Zap className="w-6 h-6" />,
  'Ropa y compras': <ShoppingBag className="w-6 h-6" />,
  'Entretenimiento': <Clapperboard className="w-6 h-6" />,
};

interface Props {
  expense: Expense | null;
  onBack: () => void;
}

export default function ExpenseDetailView({ expense, onBack }: Props) {
  if (!expense) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-32 text-center"
      >
        <p className="text-slate-500 font-medium">Selecciona un gasto en Movimientos para ver el detalle</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <header className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold text-white tracking-tight">Detalle del Gasto</h2>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-xl space-y-8">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-2xl bg-orange-500/10 text-orange-500 border border-orange-500/20 flex items-center justify-center shadow-lg">
              {categoryIcons[expense.category]}
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Categoría</p>
              <h3 className="text-xl font-bold text-white tracking-tight">{expense.category}</h3>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-4 text-slate-400">
              <Calendar className="w-5 h-5 text-orange-500/60" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-tight">Fecha</p>
                <p className="text-slate-200 font-medium">
                  {new Date(expense.date).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-slate-400">
              <Clock className="w-5 h-5 text-orange-500/60" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-tight">Hora</p>
                <p className="text-slate-200 font-medium">{expense.time || '04:20 PM'}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-slate-400">
              <Tag className="w-5 h-5 text-orange-500/60" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-tight">Descripción</p>
                <p className="text-slate-200 font-medium">{expense.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-slate-400">
              <CreditCard className="w-5 h-5 text-orange-500/60" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-tight">Medio de Pago</p>
                <p className="text-slate-200 font-medium">Efectivo / Débito</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-orange-500/20 shadow-xl flex flex-col justify-between bg-gradient-to-br from-slate-900/40 to-orange-950/10">
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Monto Total</p>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold text-white font-mono tracking-tighter">
                {formatCOP(expense.amount).replace('COP', '').trim()}
              </span>
              <span className="text-lg font-bold text-orange-500 tracking-wider">COP</span>
            </div>
          </div>

          <div className="space-y-4">
            <button className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-all shadow-lg border border-slate-700">
              Editar Gasto
            </button>
            <button
              onClick={onBack}
              className="w-full py-4 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-orange-900/20"
            >
              Volver al Dashboard
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
