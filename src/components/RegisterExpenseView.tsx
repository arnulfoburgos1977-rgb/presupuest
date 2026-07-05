/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Utensils, Bus, Zap, ShoppingBag, Clapperboard, Check, AlertCircle } from 'lucide-react';
import { Expense } from '../types';

const categories = [
  { name: 'Alimentación', icon: <Utensils className="w-5 h-5" />, color: 'orange' },
  { name: 'Transporte', icon: <Bus className="w-5 h-5" />, color: 'blue' },
  { name: 'Servicios públicos', icon: <Zap className="w-5 h-5" />, color: 'yellow' },
  { name: 'Ropa y compras', icon: <ShoppingBag className="w-5 h-5" />, color: 'purple' },
  { name: 'Entretenimiento', icon: <Clapperboard className="w-5 h-5" />, color: 'pink' },
] as const;

interface Props {
  onBack: () => void;
  onSave: (expense: Omit<Expense, 'id'>) => void;
}

export default function RegisterExpenseView({ onBack, onSave }: Props) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Expense['category'] | ''>('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const numAmount = parseFloat(amount.replace(/[^0-9]/g, ''));
    
    if (!numAmount || numAmount <= 0) {
      setError('Por favor ingresa un monto válido');
      return;
    }
    if (!category) {
      setError('Por favor selecciona una categoría');
      return;
    }
    if (!description.trim()) {
      setError('Por favor ingresa una descripción');
      return;
    }

    const now = new Date();
    onSave({
      amount: numAmount,
      category: category as Expense['category'],
      description: description.trim(),
      date: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true }),
    });
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    if (value) {
      setAmount(new Intl.NumberFormat('es-CO').format(parseInt(value)));
    } else {
      setAmount('');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-2xl mx-auto"
    >
      <header className="flex items-center gap-4 mb-10">
        <button
          onClick={onBack}
          className="p-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Registrar Nuevo Gasto</h2>
          <p className="text-slate-500 text-sm font-medium">Completa los datos rápidamente</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Amount Input */}
        <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-xl focus-within:border-orange-500/30 transition-all">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4">¿Cuánto gastaste?</label>
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-bold text-orange-500">$</span>
            <input
              type="text"
              value={amount}
              onChange={handleAmountChange}
              placeholder="0"
              className="w-full bg-transparent text-5xl font-bold text-white font-mono focus:outline-none placeholder:text-slate-800 tracking-tighter"
              autoFocus
            />
            <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">COP</span>
          </div>
        </div>

        {/* Category Picker */}
        <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-xl">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-6">Categoría</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setCategory(cat.name)}
                className={`flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all ${
                  category === cat.name
                    ? 'bg-orange-500/10 border-orange-500 text-orange-500 shadow-lg shadow-orange-500/5'
                    : 'bg-slate-800/30 border-slate-800 text-slate-500 hover:border-slate-700'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  category === cat.name ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  {cat.icon}
                </div>
                <span className="text-xs font-bold tracking-tight">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Description Input */}
        <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-xl focus-within:border-orange-500/30 transition-all">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4">Descripción / Lugar</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej: Almuerzo en Crepes & Waffles"
            className="w-full bg-transparent text-xl font-bold text-white focus:outline-none placeholder:text-slate-800 tracking-tight"
          />
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl"
          >
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm font-bold">{error}</p>
          </motion.div>
        )}

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 py-5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-all shadow-lg border border-slate-700"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-2 py-5 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-orange-900/20 flex items-center justify-center gap-2"
          >
            <Check className="w-6 h-6" />
            Guardar Gasto
          </button>
        </div>
      </form>
    </motion.div>
  );
}
