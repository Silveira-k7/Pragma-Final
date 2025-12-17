import React, { useState } from 'react';
import Calendar from 'react-calendar';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar as CalendarIcon, Clock, Plus, Trash2, AlertCircle, Building2, DoorOpen, CheckCircle, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import toast from 'react-hot-toast';
import 'react-calendar/dist/Calendar.css';

const TIME_SLOTS = [
  { start: '07:10', end: '08:00' },
  { start: '08:00', end: '08:50' },
  { start: '08:50', end: '09:40' },
  { start: '9:55', end: '10:45' },
  { start: '10:45', end: '11:35' },
  { start: '11:35', end: '12:25' },
  { start: '12:25', end: '13:15' },
  { start: '13:15', end: '14:05' },
  { start: '14:05', end: '14:55' },
  { start: '15:10', end: '16:00' },
  { start: '16:00', end: '16:50' },
  { start: '16:50', end: '17:40' },
  { start: '17:40', end: '18:30' },
  { start: '18:30', end: '19:20' },
  { start: '19:20', end: '20:05' },
  { start: '20:05', end: '20:50' },
  { start: '21:05', end: '21:50' },
  { start: '21:50', end: '22:35' },
];

interface ReservationCalendarProps {
  viewMode: 'calendar' | 'form';
}

export const ReservationCalendar: React.FC<ReservationCalendarProps> = ({ viewMode }) => {
  const { 
    blocks,
    rooms, 
    reservations, 
    selectedDate, 
    setSelectedDate, 
    addReservation, 
    addSemesterReservations, 
    deleteReservation,
    loading,
    error,
    clearError
  } = useStore();
  
  const [selectedBlock, setSelectedBlock] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [purpose, setPurpose] = useState('');
  const [isSemesterSchedule, setIsSemesterSchedule] = useState(false);
  const [weeks, setWeeks] = useState(16);
  const [usePresetTime, setUsePresetTime] = useState(true);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');

  React.useEffect(() => {
    setSelectedRoom('');
  }, [selectedBlock]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom || !teacherName || !purpose) return;

    let finalStartTime, finalEndTime;
    if (usePresetTime && selectedTimeSlot) {
      const [start, end] = selectedTimeSlot.split('-');
      finalStartTime = start;
      finalEndTime = end;
    } else {
      if (!startTime || !endTime) return;
      finalStartTime = startTime;
      finalEndTime = endTime;
    }

    const reservation = {
      room_id: selectedRoom,
      teacher_name: teacherName,
      start_time: new Date(`${format(selectedDate, 'yyyy-MM-dd')}T${finalStartTime}`).toISOString(),
      end_time: new Date(`${format(selectedDate, 'yyyy-MM-dd')}T${finalEndTime}`).toISOString(),
      purpose,
    };

    if (isSemesterSchedule) {
      await addSemesterReservations(reservation, weeks);
    } else {
      await addReservation(reservation);
    }

    if (!error) {
      resetForm();
      toast.success(isSemesterSchedule ? 'Agendamentos do semestre criados! ✅' : 'Agendamento criado com sucesso! ✅');
    }
  };

  const resetForm = () => {
    setSelectedBlock('');
    setSelectedRoom('');
    setTeacherName('');
    setStartTime('');
    setEndTime('');
    setPurpose('');
    setIsSemesterSchedule(false);
    setSelectedTimeSlot('');
    setUsePresetTime(true);
  };

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
  };

  const handleDeleteReservation = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este agendamento?')) {
      await deleteReservation(id);
      toast.success('Agendamento excluído com sucesso! ✅');
    }
  };

  const groupedReservations = blocks.map(block => {
    const blockRooms = rooms.filter(room => room.block_id === block.id);
    const roomReservations = blockRooms.map(room => {
      const roomReservations = reservations.filter(res => res.room_id === room.id);
      return {
        room,
        reservations: roomReservations
      };
    });
    return {
      block,
      rooms: roomReservations
    };
  });

  if (viewMode === 'form') {
    return (
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-effect shadow-elevated p-8 md:p-10"
        >
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Novo Agendamento
            </h2>
            <p className="text-gray-600">Preencha os detalhes para agendar uma sala</p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 bg-red-500/20 border border-red-500/50 rounded-xl p-4 flex items-start gap-3 text-red-200"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Block and Room Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Building2 className="w-4 h-4 inline mr-2" />
                  Bloco
                </label>
                <select
                  value={selectedBlock}
                  onChange={(e) => setSelectedBlock(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Selecione um bloco</option>
                  {blocks.map((block) => (
                    <option key={block.id} value={block.id}>
                      {block.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <DoorOpen className="w-4 h-4 inline mr-2" />
                  Sala
                </label>
                <select
                  value={selectedRoom}
                  onChange={(e) => setSelectedRoom(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:bg-gray-100"
                  required
                  disabled={!selectedBlock}
                >
                  <option value="">Selecione uma sala</option>
                  {rooms
                    .filter(room => room.block_id === selectedBlock)
                    .map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* Teacher Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                👨‍🏫 Professor
              </label>
              <input
                type="text"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Nome do professor"
                required
              />
            </div>

            {/* Calendar */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                <CalendarIcon className="w-4 h-4 inline mr-2" />
                Data
              </label>
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <Calendar
                  onChange={handleDateChange}
                  value={selectedDate}
                  locale="pt-BR"
                  className="w-full"
                />
              </div>
            </div>

            {/* Time Selection */}
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-gray-700">
                <Clock className="w-4 h-4 inline mr-2" />
                Horário
              </label>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 border border-gray-200">
                  <input
                    type="radio"
                    checked={usePresetTime}
                    onChange={() => setUsePresetTime(true)}
                    className="rounded-full"
                  />
                  <span className="text-sm font-medium text-gray-700">Usar horário predefinido</span>
                </label>

                <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 border border-gray-200">
                  <input
                    type="radio"
                    checked={!usePresetTime}
                    onChange={() => setUsePresetTime(false)}
                    className="rounded-full"
                  />
                  <span className="text-sm font-medium text-gray-700">Definir manualmente</span>
                </label>
              </div>

              <AnimatePresence>
                {usePresetTime ? (
                  <div>
                    <select
                      value={selectedTimeSlot}
                      onChange={(e) => setSelectedTimeSlot(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Selecione um horário</option>
                      {TIME_SLOTS.map((slot, index) => (
                        <option key={index} value={`${slot.start}-${slot.end}`}>
                          {slot.start} - {slot.end}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">Início</label>
                      <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required={!usePresetTime}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">Fim</label>
                      <input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required={!usePresetTime}
                      />
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Purpose */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">📝 Finalidade</label>
              <textarea
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                rows={3}
                placeholder="Objetivo da reserva (ex: Aula de Programação)"
                required
              />
            </div>

            {/* Semester Schedule */}
            <div className="space-y-4">
              <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 border border-gray-200">
                <input
                  type="checkbox"
                  checked={isSemesterSchedule}
                  onChange={(e) => setIsSemesterSchedule(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm font-medium text-gray-700">Agendar para todo o semestre</span>
              </label>

              <AnimatePresence>
                {isSemesterSchedule && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">📅 Número de Semanas</label>
                    <input
                      type="number"
                      value={weeks}
                      onChange={(e) => setWeeks(parseInt(e.target.value))}
                      min="1"
                      max="52"
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md"
              >
                <CheckCircle className="w-5 h-5" />
                {loading ? 'Processando...' : isSemesterSchedule ? 'Confirmar Semestre' : 'Confirmar'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 bg-white border border-gray-300 rounded-lg font-semibold transition-colors hover:bg-gray-50 text-gray-700"
              >
                Limpar
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-effect border-red-500/50 rounded-xl p-4 flex items-start gap-3 text-red-200"
        >
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calendar */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-effect shadow-elevated p-6 rounded-2xl"
        >
          <div className="mb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-blue-400" />
              Calendário
            </h3>
          </div>
          <div className="glass-effect-light p-4 rounded-xl">
            <Calendar
              onChange={handleDateChange}
              value={selectedDate}
              locale="pt-BR"
            />
          </div>
        </motion.div>

        {/* Reservations List */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-effect shadow-elevated p-6 rounded-2xl"
        >
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-400" />
            Agendamentos do Dia
          </h3>
          
          <div className="max-h-96 overflow-y-auto space-y-4">
            {loading ? (
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-slate-300 text-center py-8"
              >
                Carregando agendamentos...
              </motion.div>
            ) : groupedReservations.some(b => b.rooms.some(r => r.reservations.length > 0)) ? (
              groupedReservations.map(({ block, rooms }) => (
                rooms.some(r => r.reservations.length > 0) && (
                  <div key={block.id} className="space-y-3">
                    <div className="flex items-center gap-2 text-blue-300 font-semibold">
                      <Building2 className="w-4 h-4" />
                      {block.name}
                    </div>
                    
                    {rooms.map(({ room, reservations }) => (
                      reservations.length > 0 && (
                        <motion.div key={room.id} className="ml-4 space-y-2">
                          <div className="flex items-center gap-2 text-slate-300 text-sm">
                            <DoorOpen className="w-3 h-3" />
                            {room.name}
                          </div>
                          
                          {reservations.map((reservation, idx) => (
                            <motion.div
                              key={reservation.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.05 }}
                              className="ml-6 glass-effect-light p-3 rounded-lg group hover:bg-white/20"
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <p className="font-semibold text-white">{reservation.teacher_name}</p>
                                  <p className="text-xs text-slate-300 flex items-center gap-1 mt-1">
                                    <Clock className="w-3 h-3" />
                                    {format(new Date(reservation.start_time), 'HH:mm')}
                                    <ArrowRight className="w-3 h-3" />
                                    {format(new Date(reservation.end_time), 'HH:mm')}
                                  </p>
                                </div>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => handleDeleteReservation(reservation.id)}
                                  className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all"
                                  title="Excluir agendamento"
                                >
                                  <Trash2 size={16} />
                                </motion.button>
                              </div>
                              <p className="mt-2 text-xs text-slate-300">{reservation.purpose}</p>
                            </motion.div>
                          ))}
                        </motion.div>
                      )
                    ))}
                  </div>
                )
              ))
            ) : (
              <motion.p
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-slate-400 text-center py-8"
              >
                Nenhum agendamento para este dia 📭
              </motion.p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};