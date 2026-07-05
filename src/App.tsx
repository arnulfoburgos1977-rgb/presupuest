/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SummaryCard from './components/SummaryCard';
import DailyChart from './components/DailyChart';
import RecentMovements from './components/RecentMovements';
import MovementsView from './components/MovementsView';
import ExpenseDetailView from './components/ExpenseDetailView';
import RegisterExpenseView from './components/RegisterExpenseView';
import RegisterIncomeView from './components/RegisterIncomeView';
import AssistantDrawer from './components/AssistantDrawer';
import { BUDGET_DATA, RECENT_EXPENSES } from './data';
import { ViewType, Expense, Income, Movement } from './types';

import { LayoutGrid, BarChart2, PieChart, List, Settings, Plus, Wallet, Bot } from 'lucide-react';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState(BUDGET_DATA.monthlyBudget);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);

  const budgetSummary = useMemo(() => {
    const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const totalIncome = incomes.reduce((acc, curr) => acc + curr.amount, 0);
    const totalAvailableBudget = monthlyBudget + totalIncome;
    const availableBalance = totalAvailableBudget - totalSpent;
    const spentPercentage = (totalSpent / totalAvailableBudget) * 100;
    
    return {
      monthlyBudget: totalAvailableBudget,
      totalSpent,
      availableBalance,
      spentPercentage
    };
  }, [expenses, incomes, monthlyBudget]);

  const allMovements = useMemo(() => {
    const combined: Movement[] = [
      ...expenses.map(e => ({ ...e, type: 'expense' as const })),
      ...incomes
    ];
    return combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, incomes]);

  const handleSaveExpense = (newExpenseData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...newExpenseData,
      id: Math.random().toString(36).substring(2, 9),
      type: 'expense'
    };
    setExpenses([newExpense, ...expenses]);
    setCurrentView('dashboard');
  };

  const handleSaveIncome = (newIncomeData: Omit<Income, 'id'>) => {
    const newIncome: Income = {
      ...newIncomeData,
      id: Math.random().toString(36).substring(2, 9),
    };
    setIncomes([newIncome, ...incomes]);
    setCurrentView('dashboard');
  };

  const handleSelectExpense = (expense: Expense) => {
    setSelectedExpense(expense);
    setCurrentView('detail');
  };

  const renderView = () => {
    switch (currentView) {
      case 'movements':
        return (
          <MovementsView 
            expenses={allMovements} 
            onBack={() => setCurrentView('dashboard')} 
            onSelectExpense={handleSelectExpense}
            onRegister={() => setCurrentView('register')}
          />
        );
      case 'detail':
        return (
          <ExpenseDetailView 
            expense={selectedExpense} 
            onBack={() => setCurrentView('dashboard')} 
          />
        );
      case 'register':
        return (
          <RegisterExpenseView 
            onBack={() => setCurrentView('dashboard')} 
            onSave={handleSaveExpense}
          />
        );
      case 'register_income':
        return (
          <RegisterIncomeView 
            onBack={() => setCurrentView('dashboard')} 
            onSave={handleSaveIncome}
          />
        );
      default:
        return (
          <div className="space-y-10">
            {/* Top Summary Cards */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-xl font-bold text-slate-300 tracking-tight">Resumen Financiero</h2>
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setCurrentView('register_income')}
                  className="bg-[#5B3DF5] hover:bg-[#4a2ed4] text-white px-6 py-3 rounded-2xl shadow-lg shadow-[#5B3DF5]/20 transition-all font-bold text-sm flex items-center gap-2 justify-center"
                >
                  <Wallet className="w-4 h-4" />
                  Registrar Ingreso
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setCurrentView('register')}
                  className="bg-orange-600 hover:bg-orange-500 text-white px-6 py-3 rounded-2xl shadow-lg shadow-orange-900/20 transition-all font-bold text-sm flex items-center gap-2 justify-center"
                >
                  <Plus className="w-5 h-5" />
                  Registrar Gasto
                </motion.button>
              </div>
            </div>

            <SummaryCard 
              data={budgetSummary} 
              onUpdateBudget={(val) => setMonthlyBudget(val)}
            />
            
            {expenses.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center space-y-6 bg-slate-900/40 rounded-[3rem] border border-slate-800 border-dashed"
              >
                <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                  <Plus className="w-10 h-10 text-slate-600" />
                </div>
                <div className="space-y-2 max-w-md">
                  <h2 className="text-3xl font-bold text-white tracking-tight">Aún no hay gastos este mes</h2>
                  <p className="text-slate-500 font-medium">Registra el primero y empieza a ver en qué se va la plata</p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentView('register')}
                  className="bg-orange-600 hover:bg-orange-500 text-white px-10 py-4 rounded-2xl shadow-xl shadow-orange-900/20 transition-all font-bold text-lg flex items-center gap-3"
                >
                  <Plus className="w-6 h-6" />
                  Registrar tu primer gasto
                </motion.button>
              </motion.div>
            ) : (
              <>
                {/* Progress Section */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-slate-900/40 p-8 rounded-[2rem] border border-slate-800 shadow-sm"
                >
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-300 text-lg">Progreso del Presupuesto</h3>
                    <span className="text-orange-500 font-bold text-lg">
                      {Math.round(budgetSummary.spentPercentage * 10) / 10}% <span className="text-slate-500 text-sm font-normal ml-1">del presupuesto utilizado</span>
                    </span>
                  </div>
                  <div className="relative h-4 w-full bg-slate-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(budgetSummary.spentPercentage, 100)}%` }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className={`absolute top-0 left-0 h-full rounded-full shadow-[0_0_15px_rgba(234,88,12,0.4)] ${budgetSummary.availableBalance < 0 ? 'bg-rose-500' : 'bg-orange-600'}`} 
                    />
                  </div>
                  <div className="flex justify-between mt-4 text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                    <span>Día 19 de 30</span>
                    <span>QUEDAN $ {new Intl.NumberFormat('es-CO').format(Math.max(0, budgetSummary.availableBalance))} COP PARA EL RESTO DEL MES</span>
                  </div>
                </motion.div>

                {/* Grid for Chart and Recent Movements */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                  <div className="lg:col-span-8">
                    <DailyChart />
                  </div>
                  <div className="lg:col-span-4">
                    <RecentMovements 
                      expenses={allMovements}
                      onSeeMore={() => setCurrentView('movements')}
                      onSelectExpense={handleSelectExpense}
                      onRegister={() => setCurrentView('register')}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] font-sans selection:bg-orange-500/30 flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-16 sm:w-20 border-r border-slate-800 flex flex-col items-center py-8 gap-10 bg-[#0f172a] shrink-0">
        <div 
          onClick={() => setCurrentView('dashboard')}
          className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-900/20 cursor-pointer"
        >
          <div className="w-5 h-5 border-2 border-white rounded-sm rotate-45" />
        </div>
        <nav className="flex flex-col gap-6 text-slate-500">
          <button 
            onClick={() => setCurrentView('dashboard')}
            className={`p-2 transition-colors ${currentView === 'dashboard' ? 'text-orange-500' : 'hover:text-orange-500'}`}
          >
            <LayoutGrid className="w-6 h-6" />
          </button>
          <button className="p-2 hover:text-orange-500 transition-colors"><BarChart2 className="w-6 h-6" /></button>
          <button className="p-2 hover:text-orange-500 transition-colors"><PieChart className="w-6 h-6" /></button>
          <button 
            onClick={() => setCurrentView('movements')}
            className={`p-2 transition-colors ${currentView === 'movements' ? 'text-orange-500' : 'hover:text-orange-500'}`}
          >
            <List className="w-6 h-6" />
          </button>
        </nav>
        <div className="mt-auto flex flex-col gap-6">
          <button 
            onClick={() => setIsAssistantOpen(true)}
            className={`p-2 transition-colors relative ${isAssistantOpen ? 'text-[#5B3DF5]' : 'text-slate-500 hover:text-[#5B3DF5]'}`}
          >
            <Bot className="w-6 h-6" />
            <div className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          </button>
          <button className="p-2 text-slate-500 hover:text-orange-500 transition-colors"><Settings className="w-6 h-6" /></button>
        </div>
      </aside>

      {/* Main Dashboard */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10">
          {/* Header */}
          <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-10">
            <div>
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-3xl font-bold tracking-tight text-white cursor-pointer"
                onClick={() => setCurrentView('dashboard')}
              >
                Mi Presupuesto Mensual
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="text-slate-400 font-medium mt-1"
              >
                Control de finanzas personales · <span className="text-orange-500">Junio 2026</span>
              </motion.p>
            </div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-slate-900/50 px-6 py-4 rounded-2xl border border-slate-800 shadow-xl flex flex-col"
            >
              <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-1">ESTADO DEL MES</span>
              <div className="flex items-center gap-3">
                <div className={`w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(249,115,22,0.5)] ${budgetSummary.availableBalance < 0 ? 'bg-rose-500 shadow-rose-900/50' : 'bg-orange-500 shadow-orange-900/50'}`} />
                <span className={`font-bold text-sm tracking-wide ${budgetSummary.availableBalance < 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                  {budgetSummary.availableBalance < 0 ? 'Balance negativo' : 'Balance positivo'}
                </span>
              </div>
            </motion.div>
          </header>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Floating AI Button for mobile/tablet */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsAssistantOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-[#5B3DF5] text-white rounded-2xl shadow-2xl shadow-[#5B3DF5]/40 flex items-center justify-center z-30 border border-white/10 sm:hidden"
        >
          <Bot className="w-7 h-7" />
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-slate-950 animate-pulse" />
        </motion.button>
      </div>

      <AssistantDrawer 
        isOpen={isAssistantOpen} 
        onClose={() => setIsAssistantOpen(false)} 
        availableBalance={budgetSummary.availableBalance}
        userName="Arnulfo"
        onRegisterExpense={(expense) => {
          const newExpense: Expense = {
            ...expense,
            id: Math.random().toString(36).substring(2, 9),
            type: 'expense'
          };
          setExpenses(prev => [newExpense, ...prev]);
        }}
      />
    </div>
  );
}
