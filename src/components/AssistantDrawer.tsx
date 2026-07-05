/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Send, X, User, Check, AlertCircle, Sparkles, Minus, Camera, Mic, Square, Paperclip } from 'lucide-react';
import { Expense } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
  isSuccess?: boolean;
  attachments?: { mimeType: string, data: string }[];
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onRegisterExpense: (expense: Omit<Expense, 'id'>) => void;
  availableBalance: number;
  userName: string;
}

export default function AssistantDrawer({ isOpen, onClose, onRegisterExpense, availableBalance, userName }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `¡Hola ${userName}! Soy tu asistente de presupuesto. ¿En qué puedo ayudarte hoy? Puedes escribirme, subir una foto de un recibo o enviarme un audio.` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachments, setAttachments] = useState<{ mimeType: string, data: string }[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string).split(',')[1];
      setAttachments(prev => [...prev, { mimeType: file.type, data: base64 }]);
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = (event.target?.result as string).split(',')[1];
          setAttachments(prev => [...prev, { mimeType: 'audio/webm', data: base64 }]);
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      setMessages(prev => [...prev, { role: 'assistant', content: 'No pude acceder al micrófono. Por favor revisa los permisos.', isError: true }]);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && attachments.length === 0) || isLoading) return;

    const userMessage = input.trim();
    const currentAttachments = [...attachments];
    
    setInput('');
    setAttachments([]);
    setMessages(prev => [...prev, { role: 'user', content: userMessage, attachments: currentAttachments }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, { role: 'user', content: userMessage, attachments: currentAttachments }],
          context: {
            userName,
            availableBalance,
            today: new Date().toISOString().split('T')[0]
          }
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        let errorMsg = 'Lo siento, ocurrió un error inesperado.';
        if (data.status === 429) {
          errorMsg = 'He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.';
        } else if (data.status === 503) {
          errorMsg = 'El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.';
        } else if (data.message) {
          errorMsg = `Error: ${data.message}`;
        }
        
        setMessages(prev => [...prev, { role: 'assistant', content: errorMsg, isError: true }]);
        return;
      }

      setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);

      if (data.functionCalls && data.functionCalls.length > 0) {
        const call = data.functionCalls[0];
        if (call.name === 'registerExpense') {
          const args = call.args;
          onRegisterExpense({
            amount: args.amount,
            description: args.description,
            category: args.category,
            date: args.date,
            time: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true }),
            type: 'expense'
          });
          
          setMessages(prev => [...prev, { 
            role: 'assistant', 
            content: `✅ ¡Listo, ${userName}! He guardado tu gasto de $${new Intl.NumberFormat('es-CO').format(args.amount)} en ${args.description}.`,
            isSuccess: true 
          }]);
        }
      }
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'No pude conectar con el servidor. Revisa tu conexión.',
        isError: true 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl z-50 flex flex-col"
          >
            <header className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#5B3DF5] rounded-xl flex items-center justify-center shadow-lg shadow-[#5B3DF5]/20">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-bold tracking-tight">Asistente Inteligente</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">En línea</span>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    msg.role === 'assistant' ? 'bg-slate-800 text-slate-400' : 'bg-[#5B3DF5] text-white'
                  }`}>
                    {msg.role === 'assistant' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-[#5B3DF5] text-white' 
                      : msg.isError 
                        ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400'
                        : msg.isSuccess
                          ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                          : 'bg-slate-800 text-slate-200'
                  }`}>
                    {msg.content}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {msg.attachments.map((att, idx) => (
                          <div key={idx} className="bg-white/10 p-2 rounded-lg flex items-center gap-2 text-[10px]">
                            {att.mimeType.startsWith('image') ? <Camera className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                            <span>Archivo adjunto</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {msg.isError && <AlertCircle className="w-4 h-4 mt-2" />}
                    {msg.isSuccess && <Check className="w-4 h-4 mt-2" />}
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-800 text-slate-400 flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-slate-800 p-4 rounded-2xl flex gap-1 items-center">
                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1 h-1 bg-slate-400 rounded-full" />
                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1 h-1 bg-slate-400 rounded-full" />
                    <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1 h-1 bg-slate-400 rounded-full" />
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-6 border-t border-slate-800 bg-slate-900/80 backdrop-blur-md">
              {attachments.length > 0 && (
                <div className="mb-4 flex flex-wrap gap-2">
                  {attachments.map((att, i) => (
                    <div key={i} className="relative group">
                      <div className="bg-slate-800 border border-slate-700 p-2 rounded-xl flex items-center gap-2 text-xs text-slate-300 pr-8">
                        {att.mimeType.startsWith('image') ? <Camera className="w-4 h-4 text-emerald-400" /> : <Mic className="w-4 h-4 text-emerald-400" />}
                        <span>{att.mimeType.split('/')[0]} adjunto</span>
                      </div>
                      <button 
                        onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}
                        className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1 shadow-lg hover:bg-rose-400 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="relative">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ej: Registra un café por 5000"
                    className="w-full bg-slate-800 border border-slate-700 rounded-2xl py-4 pl-6 pr-24 text-white placeholder:text-slate-500 focus:outline-none focus:border-[#5B3DF5] transition-all"
                    disabled={isLoading || isRecording}
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isLoading || isRecording}
                      className="p-2 text-slate-400 hover:text-white transition-colors"
                    >
                      <Camera className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={isRecording ? stopRecording : startRecording}
                      disabled={isLoading}
                      className={`p-2 transition-colors ${isRecording ? 'text-rose-500 animate-pulse' : 'text-slate-400 hover:text-white'}`}
                    >
                      {isRecording ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </button>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={(!input.trim() && attachments.length === 0) || isLoading || isRecording}
                  className="w-full py-4 bg-[#5B3DF5] text-white rounded-2xl hover:bg-[#4a2ed4] disabled:opacity-50 disabled:hover:bg-[#5B3DF5] transition-all shadow-lg shadow-[#5B3DF5]/20 font-bold flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Enviar mensaje
                </button>
              </form>
              <p className="text-[10px] text-slate-600 mt-4 text-center font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                <Sparkles className="w-3 h-3" /> Potenciado por Gemini AI
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
