
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Bell, LogOut, Check, X, Clock, FileText, ClipboardCheck, Settings as SettingsIcon } from 'lucide-react';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import ReportsList from './components/ReportsList';
import CalendarView from './components/CalendarView';
import TaskBoard from './components/TaskBoard';
import TeamManagement from './components/TeamManagement';
import Settings from './components/Settings';
import GeminiAssistant, { GeminiAssistantHandle } from './components/GeminiAssistant';
import VentureManager from './components/VentureManager';
import Login from './components/Login';
import { mockData as initialData } from './mockData';
import { supabaseService } from './services/supabaseService';
import { 
  DashboardData, 
  Task, 
  ContentItem, 
  Report, 
  PortalUser, 
  VentureState,
  Notification
} from './types';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<PortalUser | null>(null);
  const [activeVentureId, setActiveVentureId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'reports' | 'calendar' | 'tasks' | 'team' | 'settings' | 'portfolio'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentVentureState, setCurrentVentureState] = useState<VentureState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [allVentures, setAllVentures] = useState<any[]>([]);
  
  const aiRef = useRef<GeminiAssistantHandle>(null);

  // Load data when venture changes
  useEffect(() => {
    if (activeVentureId) {
      loadVentureData(activeVentureId);
    }
  }, [activeVentureId]);

  const loadVentureData = async (id: string) => {
    setIsLoading(true);
    try {
      const state = await supabaseService.getVentureState(id);
      setCurrentVentureState(state);
    } catch (err) {
      console.error("Fout bij laden van database:", err);
      // Fallback naar mock indien db niet geconfigureerd is
      if (initialData.ventures[id]) setCurrentVentureState(initialData.ventures[id]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (user: PortalUser) => {
    setCurrentUser(user);
    if (user.role === 'SuperAdmin') {
      setActiveVentureId(user.ventureId || Object.keys(initialData.ventures)[0]);
      setActiveTab('portfolio');
    } else {
      setActiveVentureId(user.ventureId || null);
      setActiveTab('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveVentureId(null);
    setCurrentVentureState(null);
  };

  const handleAddTask = async (title: string, description: string) => {
    if (!activeVentureId || !currentVentureState) return;
    try {
      const newTask = await supabaseService.addTask(activeVentureId, {
        title,
        description,
        status: 'open',
        requested_by_client: currentUser?.role === 'ClientDirector'
      });
      setCurrentVentureState({
        ...currentVentureState,
        tasks: [newTask, ...currentVentureState.tasks]
      });
    } catch (err) {
      console.error("Kon taak niet opslaan:", err);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, newStatus: Task['status']) => {
    if (!currentVentureState) return;
    try {
      await supabaseService.updateTaskStatus(taskId, newStatus);
      setCurrentVentureState({
        ...currentVentureState,
        tasks: currentVentureState.tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
      });
    } catch (err) {
      console.error("Status update mislukt:", err);
    }
  };

  const renderContent = () => {
    if (activeTab === 'portfolio' && currentUser?.role === 'SuperAdmin') {
      return (
        <VentureManager 
          ventures={allVentures.length > 0 ? allVentures : Object.values(initialData.ventures).map(v => v.venture)}
          onAddVenture={() => {}} 
          onDeleteVenture={() => {}} 
          onSelectVenture={(id) => { setActiveVentureId(id); setActiveTab('dashboard'); }}
        />
      );
    }

    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-96 space-y-4">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-bold uppercase tracking-widest text-dark/30">Laden van Database...</p>
        </div>
      );
    }

    if (!activeVentureId || !currentVentureState) {
        return <div className="p-20 text-center text-dark/40 font-bold uppercase tracking-widest text-xs">Geen actieve venture geladen.</div>;
    }

    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview data={currentVentureState} onNavigate={(tab) => setActiveTab(tab as any)} />;
      case 'reports':
        return (
          <ReportsList 
            reports={currentVentureState.reports} 
            onAddReport={() => {}} 
            onDeleteReport={() => {}} 
            canManage={currentUser?.role === 'SuperAdmin'}
            availableChannels={currentVentureState.venture.channels || []}
          />
        );
      case 'calendar':
        return (
          <CalendarView 
            content={currentVentureState.contentCalendar} 
            availableChannels={currentVentureState.venture.channels || []} 
            onUpdateStatus={async (id, status) => {
              await supabaseService.updateContentStatus(id, status);
              loadVentureData(activeVentureId!);
            }} 
            onAddContent={() => {}} 
            onUpdateContent={() => {}} 
            onDeleteContent={() => {}} 
            canManage={currentUser?.role === 'SuperAdmin'} 
          />
        );
      case 'tasks':
        return (
          <TaskBoard 
            tasks={currentVentureState.tasks} 
            onUpdateStatus={handleUpdateTaskStatus} 
            onAddTask={handleAddTask} 
            onDeleteTask={async (id) => {
              await supabaseService.deleteTask(id);
              loadVentureData(activeVentureId!);
            }}
            canManageStatus={true} 
          />
        );
      case 'team':
        return <TeamManagement team={currentVentureState.team} ventureName={currentVentureState.venture.name} onAddMember={() => {}} onRemoveMember={() => {}} onUpdateRole={() => {}} canManage={currentUser?.role === 'SuperAdmin'} />;
      case 'settings':
        return <Settings venture={currentVentureState.venture} onUpdateVenture={() => {}} canManage={currentUser?.role === 'SuperAdmin'} />;
      default:
        return <DashboardOverview data={currentVentureState} />;
    }
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} availableUsers={initialData.users} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-neutral-light font-sans text-dark">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        venture={currentVentureState?.venture || null}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
        isAdmin={currentUser?.role === 'SuperAdmin'}
        ventures={allVentures.length > 0 ? allVentures : Object.values(initialData.ventures).map(v => v.venture)}
        activeVentureId={activeVentureId}
        onSwitchVenture={setActiveVentureId}
      />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="h-16 border-b border-neutral/30 bg-white flex items-center justify-between px-8 sticky top-0 z-30">
           <h1 className="text-xs font-black text-dark uppercase tracking-[0.2em]">{activeTab}</h1>
           <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                 <div className="text-right hidden sm:block">
                    <p className="text-[11px] font-black text-dark uppercase leading-none mb-0.5">{currentUser.name}</p>
                    <p className="text-[9px] font-bold text-dark/40 uppercase tracking-widest">{currentUser.role}</p>
                 </div>
                 <img src={currentUser.avatar_url} className="w-8 h-8 rounded-card border border-neutral/30 shadow-sm" alt="profile" />
              </div>
           </div>
        </header>

        <main className="p-8 max-w-7xl mx-auto w-full flex-1">
          {renderContent()}
        </main>
      </div>

      {currentVentureState && <GeminiAssistant ref={aiRef} data={currentVentureState} />}
    </div>
  );
};

export default App;
