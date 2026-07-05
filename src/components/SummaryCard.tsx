import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingDown, Wallet, CreditCard, Edit2, Check, X } from 'lucide-react';
import { BudgetSummary } from '../types';
import { formatCOP } from '../utils';

interface Props {
  data: BudgetSummary;
  onUpdateBudget?: (value: number) => void;
}

export default function SummaryCard({ data, onUpdateBudget }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(data.monthlyBudget.toString());

  const handleUpdate = () => {
    const val = parseFloat(editValue.replace(/[^0-9]/g, ''));
    if (!isNaN(val) && val > 0) {
      onUpdateBudget?.(val);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditValue(data.monthlyBudget.toString());
    setIsEditing(false);
  };

  const renderValue = (value: number, isOrange = false) => {
    const formatted = formatCOP(value).replace('COP', '').trim();
    return (
      <div className="flex items-baseline gap-1.5 mt-1">
        <span className={`text-3xl font-bold tracking-tight font-mono ${isOrange ? 'text-orange-500' : 'text-white'}`}>{formatted}</span>
        <span className="text-xs font-bold text-slate-500 tracking-wider">COP</span>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Presupuesto */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900/40 p-7 rounded-[2rem] border border-slate-800 shadow-xl flex flex-col justify-between group transition-all hover:bg-slate-900/60 relative overflow-hidden"
      >
        <div className="flex justify-between items-start">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">PRESUPUESTO MENSUAL</span>
          <div className="flex gap-2">
            {!isEditing ? (
              <button 
                onClick={() => setIsEditing(true)}
                className="p-2 bg-slate-800 rounded-xl text-slate-400 hover:text-orange-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            ) : null}
            <div className="p-2.5 bg-slate-800 rounded-xl text-slate-400 group-hover:text-orange-500 transition-colors">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {isEditing ? (
            <motion.div
              key="edit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-4 flex flex-col gap-3"
            >
              <div className="flex items-baseline gap-2 bg-slate-800/50 p-3 rounded-xl border border-slate-700">
                <span className="text-orange-500 font-bold">$</span>
                <input
                  type="text"
                  value={new Intl.NumberFormat('es-CO').format(parseInt(editValue.replace(/[^0-9]/g, '') || '0'))}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="bg-transparent text-xl font-bold text-white font-mono focus:outline-none w-full"
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handleUpdate}
                  className="flex-1 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1"
                >
                  <Check className="w-3 h-3" /> Guardar
                </button>
                <button 
                  onClick={handleCancel}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {renderValue(data.monthlyBudget)}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Total Gastado */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-slate-900/40 p-7 rounded-[2rem] border border-slate-800 shadow-xl flex flex-col justify-between group transition-all hover:bg-slate-900/60"
      >
        <div className="flex justify-between items-start">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">TOTAL GASTADO</span>
          <div className="p-2.5 bg-slate-800 rounded-xl text-slate-400 group-hover:text-orange-500 transition-colors">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>
        {renderValue(data.totalSpent)}
      </motion.div>

      {/* Saldo Disponible */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-slate-900/40 p-7 rounded-[2rem] border border-orange-900/30 shadow-xl flex flex-col justify-between group transition-all hover:border-orange-500/30 bg-gradient-to-br from-slate-900/40 to-orange-950/5"
      >
        <div className="flex justify-between items-start">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">SALDO DISPONIBLE</span>
          <div className="p-2.5 bg-slate-800 rounded-xl text-slate-400 group-hover:text-orange-500 transition-colors">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
        {renderValue(data.availableBalance, data.availableBalance < 0)}
      </motion.div>
    </div>
  );
}
