import React, { useState } from 'react';
import { LayoutDashboard, CalendarDays, Building2, Menu, X, Clock, LogOut, Users, Sparkles, MessageSquare, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../store/useStore';
import { BlockList } from './BlockList';
import { ReservationCalendar } from './ReservationCalendar';
import { ReservationList } from './ReservationList';
import { UserManagement } from './UserManagement';
import { Analytics } from './Analytics';
import { AISchedulingChat } from './AISchedulingChat';

type View = 'calendar' | 'list' | 'manage' | 'new-reservation' | 'users' | 'analytics' | 'ai-chat';

export const Dashboard = () => {
  const [currentView, setCurrentView] = useState<View>('calendar');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { user, logout, isAdmin } = useAuth();
  const { initializeSampleData } = useStore();

  React.useEffect(() => {
    initializeSampleData();
  }, [initializeSampleData]);

  const menuItems = [
    { id: 'calendar', label: 'Calendário', icon: CalendarDays, roles: ['admin', 'user'], color: 'from-blue-500 to-cyan-500' },
    { id: 'list', label: 'Agendamentos', icon: LayoutDashboard, roles: ['admin', 'user'], color: 'from-purple-500 to-pink-500' },
    { id: 'ai-chat', label: 'IA Agendamento', icon: Sparkles, roles: ['admin'], color: 'from-amber-500 to-orange-500' },
    { id: 'new-reservation', label: 'Novo Agendamento', icon: Clock, roles: ['admin'], color: 'from-green-500 to-emerald-500' },
    { id: 'manage', label: 'Blocos & Salas', icon: Building2, roles: ['admin'], color: 'from-indigo-500 to-blue-500' },
    { id: 'users', label: 'Usuários', icon: Users, roles: ['admin'], color: 'from-rose-500 to-red-500' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, roles: ['admin'], color: 'from-teal-500 to-cyan-500' },
  ].filter(item => item.roles.includes(user?.role || ''));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toggle button */}
      <button
        className="fixed top-4 left-4 z-50 md:hidden bg-white border border-gray-200 p-2 rounded-lg shadow-sm"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <aside className="fixed h-full z-40 w-64 md:w-64 bg-white border-r border-gray-200">
            <div className="p-6 h-full flex flex-col">
              {/* Header */}
              <div className="mb-8">
                <div className="mb-4">
                  <h1 className="text-2xl font-bold text-blue-600">PRAGMA</h1>
                  <p className="text-xs text-gray-500 mt-1 font-medium">Sistema de Gestão</p>
                </div>

                {/* User Card */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-sm font-semibold text-gray-900 truncate">{user?.full_name}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mt-2 ${
                      isAdmin()
                        ? 'bg-purple-100 text-purple-700 border border-purple-200'
                        : 'bg-blue-100 text-blue-700 border border-blue-200'
                    }`}
                  >
                    {isAdmin() ? 'Admin' : 'Usuário'}
                  </span>
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 space-y-1 overflow-y-auto">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setCurrentView(item.id as View);
                        if (window.innerWidth < 768) setIsSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-600 border border-blue-200'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-sm font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Logout button */}
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-white hover:bg-red-50 text-red-600 border border-gray-200 hover:border-red-200 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="text-sm font-medium">Sair</span>
              </button>
            </div>
          </aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className={`${isSidebarOpen ? 'md:ml-64' : 'ml-0'} p-4 md:p-8 pt-20 md:pt-8`}>
        {currentView === 'calendar' && <ReservationCalendar viewMode="calendar" />}
        {currentView === 'new-reservation' && <ReservationCalendar viewMode="form" />}
        {currentView === 'list' && <ReservationList />}
        {currentView === 'manage' && <BlockList />}
        {currentView === 'users' && <UserManagement />}
        {currentView === 'analytics' && <Analytics />}
        {currentView === 'ai-chat' && <AISchedulingChat />}
      </main>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'white',
            color: '#1f2937',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
          },
          success: {
            icon: '✅',
            style: {
              background: 'rgba(5, 150, 105, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
            },
          },
          error: {
            icon: '❌',
            style: {
              background: 'rgba(220, 38, 38, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
            },
          },
        }}
      />
    </div>
  );
};