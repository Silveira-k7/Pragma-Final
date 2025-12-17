import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Search, Filter, Trash2, Clock, Building2, User, Trash } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import toast from 'react-hot-toast';

export const ReservationList = () => {
  const { rooms, blocks, reservations, deleteReservation } = useStore();
  const [filteredReservations, setFilteredReservations] = useState(reservations);
  const [filters, setFilters] = useState({
    search: '',
    block: '',
    room: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    let filtered = [...reservations];

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (res) =>
          res.teacher_name.toLowerCase().includes(searchLower) ||
          res.purpose.toLowerCase().includes(searchLower)
      );
    }

    if (filters.room) {
      filtered = filtered.filter((res) => res.room_id === filters.room);
    }

    if (filters.block) {
      const roomsInBlock = rooms.filter((room) => room.block_id === filters.block);
      filtered = filtered.filter((res) =>
        roomsInBlock.some((room) => room.id === res.room_id)
      );
    }

    if (filters.startDate) {
      filtered = filtered.filter(
        (res) => new Date(res.start_time) >= new Date(filters.startDate)
      );
    }

    if (filters.endDate) {
      filtered = filtered.filter(
        (res) => new Date(res.end_time) <= new Date(filters.endDate)
      );
    }

    setFilteredReservations(filtered);
  }, [filters, reservations, rooms]);

  const handleDeleteReservation = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este agendamento?')) {
      await deleteReservation(id);
      toast.success('Agendamento excluído! ✅');
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters Card */}
      <div className="bg-white border border-gray-200 shadow-sm p-6 rounded-xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Filter className="w-5 h-5 text-blue-600" />
          Filtros
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Search className="w-4 h-4 inline mr-2" />
              Pesquisar
            </label>
            <div className="relative">
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Professor ou finalidade"
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Building2 className="w-4 h-4 inline mr-2" />
              Bloco
            </label>
            <select
              value={filters.block}
              onChange={(e) => setFilters({ ...filters, block: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none cursor-pointer"
            >
              <option value="">Todos os blocos</option>
              {blocks.map((block) => (
                <option key={block.id} value={block.id}>
                  {block.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              🚪 Sala
            </label>
            <select
              value={filters.room}
              onChange={(e) => setFilters({ ...filters, room: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none cursor-pointer"
            >
              <option value="">Todas as salas</option>
              {rooms
                .filter((room) => !filters.block || room.block_id === filters.block)
                .map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              📅 Data Inicial
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              📅 Data Final
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
        </div>
      </div>

      {/* Reservations List */}
      <div className="bg-white border border-gray-200 shadow-sm p-6 rounded-xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Agendamentos <span className="text-blue-600">({filteredReservations.length})</span>
        </h2>

        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          <AnimatePresence>
            {filteredReservations.length > 0 ? (
              filteredReservations.map((reservation, idx) => {
                const room = rooms.find((r) => r.id === reservation.room_id);
                const block = blocks.find((b) => b.id === room?.block_id);
                
                return (
                  <div
                    key={reservation.id}
                    className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:bg-gray-100 group transition-all"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Building2 className="w-4 h-4 text-blue-600" />
                          <h4 className="font-semibold text-gray-900">
                            {block?.name} · {room?.name}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2 text-gray-700 text-sm mb-2">
                          <User className="w-4 h-4 text-purple-600" />
                          {reservation.teacher_name}
                        </div>
                        <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
                          <Clock className="w-4 h-4 text-amber-600" />
                          {format(new Date(reservation.start_time), "dd 'de' MMMM', às' HH:mm", {
                            locale: ptBR,
                          })}
                        </div>
                        <p className="text-sm text-gray-700 bg-blue-50 border border-blue-100 px-3 py-1 rounded-lg inline-block">
                          📚 {reservation.purpose}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteReservation(reservation.id)}
                        className="opacity-0 group-hover:opacity-100 text-red-600 hover:text-red-700 p-2 transition-all"
                        title="Excluir agendamento"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-center text-gray-600 py-8">
                Nenhum agendamento encontrado
              </p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};