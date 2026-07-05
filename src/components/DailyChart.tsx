/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DAILY_EXPENSES } from '../data';
import { formatCOP } from '../utils';

export default function DailyChart() {
  return (
    <div className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-xl h-[450px] flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h3 className="font-bold text-white text-lg tracking-tight">Gastos Diarios (COP)</h3>
          <p className="text-slate-500 text-xs font-medium">Comportamiento mensual</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-slate-700 rounded-sm" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Promedio</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-600 rounded-sm shadow-[0_0_8px_rgba(234,88,12,0.4)]" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Gasto Real</span>
          </div>
        </div>
      </div>
      
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={DAILY_EXPENSES} margin={{ bottom: 20, left: 10, right: 10 }}>
            <CartesianGrid vertical={false} stroke="#1e293b" strokeDasharray="4 4" />
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#475569', fontSize: 11, fontWeight: '700' }}
              dy={10}
              label={{ value: 'Días del Mes', position: 'insideBottom', offset: -10, fill: '#475569', fontSize: 10, fontWeight: '800', textAnchor: 'middle', textTransform: 'uppercase' }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#475569', fontSize: 11, fontWeight: '700' }}
              tickFormatter={(value) => `$${value / 1000}k`}
              dx={-10}
            />
            <Tooltip 
              cursor={{ fill: '#1e293b', opacity: 0.4 }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const day = payload[0].payload.day;
                  return (
                    <div className="bg-slate-900 p-4 shadow-2xl rounded-2xl border border-slate-800 ring-1 ring-white/5">
                      <p className="text-[10px] font-bold text-slate-500 uppercase mb-0.5 tracking-widest">Gasto Diario</p>
                      <p className="text-xs font-bold text-white mb-2">Junio {day}, 2026</p>
                      <div className="flex items-baseline gap-1 pt-2 border-t border-slate-800">
                        <span className="text-xl font-bold text-orange-500 font-mono tracking-tight">
                          {new Intl.NumberFormat('es-CO').format(payload[0].value as number)}
                        </span>
                        <span className="text-[8px] font-bold text-orange-900/60 uppercase">COP</span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="amount" radius={[4, 4, 0, 0]} barSize={20}>
              {DAILY_EXPENSES.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.amount > 150000 ? '#ea580c' : '#334155'} 
                  className="transition-all duration-300 hover:opacity-80"
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
