/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Wallet, Briefcase, TrendingUp, Gift, Banknote, RefreshCcw, MoreHorizontal, Check, AlertCircle, Calendar, CreditCard, AlignLeft } from 'lucide-react';
import { Income } from '../types';

const categories = [
  { name: 'Salario', icon: <Banknote className="w-5 h-5" /> },
  { name: 'Trabajo independiente', icon: <Briefcase className="w-5 h-5" /> },
  { name: 'Negocio', icon: <TrendingUp className="w-5 h-5" /> },
  { name: 'Inversiones', icon: <TrendingUp className="w-5 h-5" /> },
  { name: 'Regalo', icon: <Gift className="w-5 h-5" /> },
  { name: 'Bonificación', icon: <TrendingUp className="w-5 h-5" /> },
  { name: 'Reembolso', icon: <RefreshCcw className="w-5 h-5" /> },
  { name: 'Otro', icon: <MoreHorizontal className="w-5 h-5" /> },
] as const;

const paymentMethods = [
  'Efectivo', 'Cuenta bancaria', 'Nequi', 'Daviplata', 'Tarjeta', 'Otro'
] as const;

interface Props {
  onBack: () => void;
  onSave: (income: Omit<Income, 'id'>) => void;
}

export default function RegisterIncomeView({ onBack, onSave }: Props) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Income['category'] | ''>('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<Income['paymentMethod'] | ''>('');
  const [observations, setObservations] = useState('');
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const numAmount = parseFloat(amount.replace(/[^0-9]/g, ''));
    
    if (!numAmount || numAmount <= 0) {
      setError('Por favor ingresa un valor mayor que cero');
      return;
    }
    if (!description.trim()) {
      setError('Por favor ingresa una descripción');
      return;
    }
    if (!category) {
      setError('Por favor selecciona una categoría');
      return;
    }
    if (!paymentMethod) {
      setError('Por favor selecciona un medio de pago');
      return;
    }

    setShowSuccess(true);
    
    setTimeout(() => {
      onSave({
        amount: numAmount,
        description: description.trim(),
        category: category as Income['category'],
        date,
        paymentMethod: paymentMethod as Income['paymentMethod'],
        observations: observations.trim(),
        time: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true }),
        type: 'income'
      });
    }, 1500);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    if (value) {
      setAmount(new Intl.NumberFormat('es-CO').format(parseInt(value)));
    } else {
      setAmount('');
    }
  };

  if (showSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20"
        >
          <Check className="w-12 h-12 text-white" />
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-white mb-2"
        >
          ¡Ingreso registrado correctamente!
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500"
        >
          Actualizando tu presupuesto...
        </motion.p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-3xl mx-auto pb-20"
    >
      <header className="flex items-center gap-4 mb-10">
        <button
          onClick={onBack}
          className="p-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Registrar Nuevo Ingreso</h2>
          <p className="text-slate-500 text-sm font-medium">Actualiza tu presupuesto disponible</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Valor del Ingreso */}
        <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-xl focus-within:border-[#5B3DF5]/30 transition-all">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4 flex items-center gap-2">
            <Wallet className="w-3 h-3" /> ¿Cuánto recibiste?
          </label>
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-bold text-[#5B3DF5]">$</span>
            <input
              type="text"
              value={amount}
              onChange={handleAmountChange}
              placeholder="0"
              className="w-full bg-transparent text-5xl font-bold text-white font-mono focus:outline-none placeholder:text-slate-800 tracking-tighter"
              autoFocus
              required
            />
            <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">COP</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Descripción */}
          <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-xl focus-within:border-[#5B3DF5]/30 transition-all">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4 flex items-center gap-2">
              <AlignLeft className="w-3 h-3" /> Descripción
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej: Pago quincena"
              className="w-full bg-transparent text-xl font-bold text-white focus:outline-none placeholder:text-slate-800 tracking-tight"
              required
            />
          </div>

          {/* Fecha */}
          <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-xl focus-within:border-[#5B3DF5]/30 transition-all">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4 flex items-center gap-2">
              <Calendar className="w-3 h-3" /> Fecha del ingreso
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-transparent text-xl font-bold text-white focus:outline-none [color-scheme:dark] tracking-tight"
              required
            />
          </div>
        </div>

        {/* Categoría */}
        <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-xl">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-6">Categoría</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setCategory(cat.name)}
                className={`flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all ${
                  category === cat.name
                    ? 'bg-[#5B3DF5]/10 border-[#5B3DF5] text-[#5B3DF5] shadow-lg shadow-[#5B3DF5]/5'
                    : 'bg-slate-800/30 border-slate-800 text-slate-500 hover:border-slate-700'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  category === cat.name ? 'bg-[#5B3DF5] text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  {cat.icon}
                </div>
                <span className="text-[10px] font-bold tracking-tight text-center">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Medio de Pago */}
          <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-xl">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-6 flex items-center gap-2">
              <CreditCard className="w-3 h-3" /> Medio de pago
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as Income['paymentMethod'])}
              className="w-full bg-slate-800/50 border border-slate-800 rounded-xl p-4 text-white font-bold focus:outline-none focus:border-[#5B3DF5] appearance-none"
              required
            >
              <option value="" disabled>Selecciona un medio</option>
              {paymentMethods.map(method => (
                <option key={method} value={method}>{method}</option>
              ))}
            </select>
          </div>

          {/* Observaciones */}
          <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-xl focus-within:border-[#5B3DF5]/30 transition-all">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4 flex items-center gap-2">
              <AlignLeft className="w-3 h-3" /> Observaciones (opcional)
            </label>
            <textarea
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              placeholder="Notas adicionales..."
              className="w-full bg-transparent text-white font-medium focus:outline-none placeholder:text-slate-800 tracking-tight resize-none h-12"
            />
          </div>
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

        <div className="flex gap-4 pt-6">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 py-5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-all shadow-lg border border-slate-700"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-2 py-5 bg-[#5B3DF5] hover:bg-[#4a2ed4] text-white font-bold rounded-2xl transition-all shadow-lg shadow-[#5B3DF5]/20 flex items-center justify-center gap-2"
          >
            <Check className="w-6 h-6" />
            Guardar Ingreso
          </button>
        </div>
      </form>
    </motion.div>
  );
}
