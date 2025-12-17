import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User, Calendar, Clock, Building2, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import toast from 'react-hot-toast';
import { format, addWeeks, parse, isValid } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  data?: any;
}

interface SchedulingData {
  professor?: string;
  materia?: string;
  bloco?: string;
  horario?: string;
  data?: string;
  semanas?: number;
  duracao?: string;
}

export const AISchedulingChat = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Olá! Sou o assistente de agendamento PRAGMA. Posso ajudar você a agendar aulas rapidamente apenas conversando! 🎓\n\nApenas me diga:\n• Nome do professor\n• Matéria/disciplina\n• Bloco desejado (C, H15, H06, H03)\n• Horário preferido\n• Data de início\n• Quantas semanas\n\nExemplo: "Quero agendar aulas do Prof. João de Cálculo no Bloco C às 08:00 toda segunda-feira por 16 semanas"',
      timestamp: new Date()
    }
  ]);
  
  const [inputMessage, setInputMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [schedulingData, setSchedulingData] = useState<SchedulingData>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { blocks, rooms, reservations, addSemesterReservations, addReservation } = useStore();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const timeSlots = [
    { start: '07:10', end: '08:00' },
    { start: '08:00', end: '08:50' },
    { start: '08:50', end: '09:40' },
    { start: '09:55', end: '10:45' },
    { start: '10:45', end: '11:35' },
    { start: '11:35', end: '12:25' },
    { start: '13:15', end: '14:05' },
    { start: '14:05', end: '14:55' },
    { start: '15:10', end: '16:00' },
    { start: '16:00', end: '16:50' },
    { start: '16:50', end: '17:40' },
    { start: '18:30', end: '19:20' },
    { start: '19:20', end: '20:05' },
    { start: '20:05', end: '20:50' },
    { start: '21:05', end: '21:50' }
  ];

  const processMessage = async (message: string) => {
    setIsProcessing(true);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const lowerMessage = message.toLowerCase();
    let response = '';
    let newSchedulingData = { ...schedulingData };
    let shouldSchedule = false;

    // Extrair informações da mensagem
    if (!newSchedulingData.professor) {
      const profMatch = message.match(/prof\.?\s*([a-záêçõ\s]+)/i);
      if (profMatch) {
        newSchedulingData.professor = `Prof. ${profMatch[1].trim()}`;
        response += `✅ Professor: ${newSchedulingData.professor}\n`;
      }
    }

    if (!newSchedulingData.materia) {
      const materias = [
        'cálculo', 'álgebra', 'física', 'química', 'programação', 'estruturas de dados',
        'banco de dados', 'engenharia de software', 'redes', 'inteligência artificial',
        'sistemas operacionais', 'estatística', 'metodologia', 'gestão', 'marketing',
        'contabilidade', 'administração', 'direito', 'psicologia', 'logística'
      ];
      
      for (const materia of materias) {
        if (lowerMessage.includes(materia)) {
          newSchedulingData.materia = materia.charAt(0).toUpperCase() + materia.slice(1);
          response += `✅ Disciplina: ${newSchedulingData.materia}\n`;
          break;
        }
      }
    }

    if (!newSchedulingData.bloco) {
      const blocoMatch = message.match(/bloco\s*([ch]\d*|[ch]\d+)/i);
      if (blocoMatch) {
        const blocoName = blocoMatch[1].toUpperCase();
        const foundBlock = blocks.find(b => b.name.toUpperCase().includes(blocoName));
        if (foundBlock) {
          newSchedulingData.bloco = foundBlock.id;
          response += `✅ Bloco: ${foundBlock.name}\n`;
        }
      }
    }

    if (!newSchedulingData.horario) {
      const horarioMatch = message.match(/(\d{1,2}):?(\d{2})?/);
      if (horarioMatch) {
        const hour = horarioMatch[1].padStart(2, '0');
        const minute = horarioMatch[2] || '00';
        const timeString = `${hour}:${minute}`;
        
        const matchingSlot = timeSlots.find(slot => 
          slot.start.startsWith(hour) || slot.start === timeString
        );
        
        if (matchingSlot) {
          newSchedulingData.horario = matchingSlot.start;
          newSchedulingData.duracao = matchingSlot.end;
          response += `✅ Horário: ${matchingSlot.start} - ${matchingSlot.end}\n`;
        }
      }
    }

    if (!newSchedulingData.semanas) {
      const semanasMatch = message.match(/(\d+)\s*semanas?/i);
      if (semanasMatch) {
        newSchedulingData.semanas = parseInt(semanasMatch[1]);
        response += `✅ Duração: ${newSchedulingData.semanas} semanas\n`;
      }
    }

    if (!newSchedulingData.data) {
      const dataMatch = message.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
      if (dataMatch) {
        newSchedulingData.data = `${dataMatch[3]}-${dataMatch[2].padStart(2, '0')}-${dataMatch[1].padStart(2, '0')}`;
        response += `✅ Data: ${dataMatch[1]}/${dataMatch[2]}/${dataMatch[3]}\n`;
      } else {
        const diasSemana = {
          'segunda': 1, 'terça': 2, 'quarta': 3, 'quinta': 4, 'sexta': 5,
          'segunda-feira': 1, 'terça-feira': 2, 'quarta-feira': 3, 'quinta-feira': 4, 'sexta-feira': 5
        };
        
        for (const [dia, numero] of Object.entries(diasSemana)) {
          if (lowerMessage.includes(dia)) {
            const hoje = new Date();
            const diasParaProximo = (numero - hoje.getDay() + 7) % 7 || 7;
            const proximaData = new Date(hoje);
            proximaData.setDate(hoje.getDate() + diasParaProximo);
            
            newSchedulingData.data = format(proximaData, 'yyyy-MM-dd');
            response += `✅ Início: ${format(proximaData, 'dd/MM/yyyy')}\n`;
            break;
          }
        }
      }
    }

    const hasAllInfo = newSchedulingData.professor && 
                      newSchedulingData.materia && 
                      newSchedulingData.bloco && 
                      newSchedulingData.horario && 
                      newSchedulingData.data;

    if (hasAllInfo && !shouldSchedule) {
      response += '\n🎯 Excelente! Tenho todas as informações:\n\n';
      response += `👨‍🏫 Prof: ${newSchedulingData.professor}\n`;
      response += `📚 Disciplina: ${newSchedulingData.materia}\n`;
      response += `🏢 Bloco: ${blocks.find(b => b.id === newSchedulingData.bloco)?.name}\n`;
      response += `⏰ Horário: ${newSchedulingData.horario} - ${newSchedulingData.duracao}\n`;
      response += `📅 Início: ${format(new Date(newSchedulingData.data), 'dd/MM/yyyy')}\n`;
      response += `📊 Duração: ${newSchedulingData.semanas || 16} semanas\n\n`;
      response += 'Digite "confirmar" para agendar ou "cancelar" para recomeçar!';
    } else if (lowerMessage.includes('confirmar') && hasAllInfo) {
      shouldSchedule = true;
    } else if (lowerMessage.includes('cancelar')) {
      newSchedulingData = {};
      response = '🔄 Cancelado! Vamos começar novamente. Me diga os detalhes do novo agendamento.';
    } else {
      const missing = [];
      if (!newSchedulingData.professor) missing.push('👨‍🏫 Professor');
      if (!newSchedulingData.materia) missing.push('📚 Disciplina');
      if (!newSchedulingData.bloco) missing.push('🏢 Bloco');
      if (!newSchedulingData.horario) missing.push('⏰ Horário');
      if (!newSchedulingData.data) missing.push('📅 Data/dia');
      
      if (missing.length > 0) {
        response += '\n📝 Preciso ainda de:\n' + missing.join(' • ');
      }
    }

    if (shouldSchedule) {
      try {
        const blockRooms = rooms.filter(r => r.block_id === newSchedulingData.bloco);
        if (blockRooms.length === 0) {
          response = '❌ Nenhuma sala disponível neste bloco.';
        } else {
          const selectedRoom = blockRooms[0];
          
          const startDate = new Date(newSchedulingData.data!);
          const [startHour, startMinute] = newSchedulingData.horario!.split(':').map(Number);
          const [endHour, endMinute] = newSchedulingData.duracao!.split(':').map(Number);
          
          startDate.setHours(startHour, startMinute, 0, 0);
          const endDate = new Date(startDate);
          endDate.setHours(endHour, endMinute, 0, 0);
          
          const reservation = {
            room_id: selectedRoom.id,
            teacher_name: newSchedulingData.professor!,
            start_time: startDate.toISOString(),
            end_time: endDate.toISOString(),
            purpose: newSchedulingData.materia!
          };
          
          const weeks = newSchedulingData.semanas || 16;
          await addSemesterReservations(reservation, weeks);
          
          const blockName = blocks.find(b => b.id === newSchedulingData.bloco)?.name;
          
          response = `🎉 Sucesso!\n\n${weeks} aulas agendadas:\n`;
          response += `👨‍🏫 ${newSchedulingData.professor}\n`;
          response += `📚 ${newSchedulingData.materia}\n`;
          response += `🏢 ${blockName} - ${selectedRoom.name}\n`;
          response += `⏰ ${newSchedulingData.horario}\n\n`;
          response += 'Pronto para novos agendamentos! 🚀';
          
          newSchedulingData = {};
          
          toast.success(`${weeks} aulas agendadas!`);
        }
      } catch (error) {
        response = '❌ Erro ao agendar. Tente novamente.';
        toast.error('Erro ao agendar');
      }
    }

    setSchedulingData(newSchedulingData);
    
    const aiMessage: Message = {
      id: Date.now().toString(),
      type: 'ai',
      content: response,
      timestamp: new Date(),
      data: newSchedulingData
    };
    
    setMessages(prev => [...prev, aiMessage]);
    setIsProcessing(false);
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isProcessing) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const messageToProcess = inputMessage;
    setInputMessage('');
    
    await processMessage(messageToProcess);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white border border-gray-200 shadow-lg rounded-xl overflow-hidden h-[650px] flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/20 rounded-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">IA Agendamento</h2>
            <p className="text-white/90 text-sm">Converse naturalmente para agendar aulas</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.type === 'ai' && (
                <div className="flex-shrink-0">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <MessageCircle className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
              )}
              
              <div className={`max-w-[75%] rounded-xl p-4 ${
                message.type === 'user' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-900'
              }`}>
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.content}
                </div>
                <div className="text-xs mt-2 opacity-60">
                  {format(message.timestamp, 'HH:mm')}
                </div>
              </div>

              {message.type === 'user' && (
                <div className="flex-shrink-0">
                  <div className="p-2 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg">
                    <User className="w-5 h-5 text-white" />
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {isProcessing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3 justify-start"
          >
            <div className="flex-shrink-0">
              <div className="p-2 bg-blue-100 rounded-lg">
                <MessageCircle className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <div className="bg-gray-100 rounded-xl p-4">
              <div className="flex items-center gap-2">
                <div className="flex space-x-1">
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity }}
                    className="w-2 h-2 bg-blue-600 rounded-full"
                  />
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.1 }}
                    className="w-2 h-2 bg-purple-600 rounded-full"
                  />
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                    className="w-2 h-2 bg-blue-600 rounded-full"
                  />
                </div>
                <span className="text-sm text-gray-700">Processando...</span>
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 bg-white p-4 space-y-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ex: 'Prof. João, Cálculo, Bloco C, 08:00, segundas..'"
            className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            disabled={isProcessing}
          />
          <motion.button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isProcessing}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center shadow-glow"
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </div>
        
        <div className="flex flex-wrap gap-2 text-xs text-gray-600">
          <span className="flex items-center gap-1 px-2 py-1 bg-gray-50 border border-gray-200 rounded-full">
            <Building2 className="w-3 h-3" /> C, H15, H06, H03
          </span>
          <span className="flex items-center gap-1 px-2 py-1 bg-gray-50 border border-gray-200 rounded-full">
            <Clock className="w-3 h-3" /> 07:10-22:35
          </span>
          <span className="flex items-center gap-1 px-2 py-1 bg-gray-50 border border-gray-200 rounded-full">
            <Calendar className="w-3 h-3" /> 16 semanas
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};