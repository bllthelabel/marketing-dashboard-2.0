
import { DashboardData } from './types';

const now = new Date();
const formatDate = (date: Date, day: number) => {
  const d = new Date(date);
  d.setDate(day);
  return d.toISOString();
};

const formatShortDate = (date: Date, day: number) => {
  const d = new Date(date);
  d.setDate(day);
  return d.toISOString().split('T')[0];
};

export const mockData: DashboardData = {
  users: [
    {
      id: 'usr-admin',
      name: 'Admin User',
      email: 'admin@venturebuilder.nl',
      role: 'SuperAdmin',
      avatar_url: 'https://i.pravatar.cc/150?u=admin'
    },
    {
      id: 'usr-sarah',
      name: 'Sarah Jenkins',
      email: 'sarah@ecoflow.com',
      role: 'ClientDirector',
      ventureId: 'vnt-ecoflow',
      avatar_url: 'https://i.pravatar.cc/150?u=sarah'
    }
  ],
  ventures: {
    'vnt-ecoflow': {
      venture: {
        id: 'vnt-ecoflow',
        name: 'EcoFlow Dynamics',
        director_name: 'Sarah Jenkins',
        logo_url: 'https://picsum.photos/seed/ecoflow/200/200',
        primary_color: '#a8543c', // Terracotta
        industry: 'Duurzame Energie',
        website: 'https://ecoflow-dynamics.com',
        description: 'Innovatieve waterstoftechnologieën voor de energietransitie.',
        channels: ['Facebook', 'Instagram', 'LinkedIn']
      },
      team: [
        { id: 'tm-1', name: 'Sarah Jenkins', email: 'sarah@ecoflow.com', role: 'Owner', avatar_url: 'https://i.pravatar.cc/150?u=sarah', status: 'active', last_login: now.toISOString() }
      ],
      reports: [
        { 
          id: 'rep-1', 
          title: `Jaarplan 2024`, 
          period: '2024', 
          report_date: formatShortDate(now, 1),
          type: 'web', 
          fileType: 'pdf',
          download_url: '#', 
          created_at: formatDate(now, 1)
        }
      ],
      performanceData: [],
      contentCalendar: [
        {
          id: 'cnt-1',
          title: 'LinkedIn Launch Event',
          channel: 'LinkedIn',
          scheduled_date: formatDate(now, 15),
          status: 'scheduled',
          preview_text: 'Aankondiging van ons nieuwe platform.'
        }
      ],
      tasks: [
        {
          id: 'task-1',
          title: 'Merkstrategie Review',
          description: 'Bekijk het nieuwe brandbook.',
          status: 'in_progress',
          requested_by_client: true,
          created_at: now.toISOString()
        }
      ],
      notifications: [
        {
          id: 'not-1',
          title: 'Systeem Update',
          message: 'Nieuwe merkstijl is succesvol doorgevoerd in uw dashboard.',
          type: 'system',
          timestamp: now.toISOString(),
          read: false
        }
      ]
    }
  }
};
