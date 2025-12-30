
import { supabase } from '../lib/supabase';
import { VentureState, Task, Report, ContentItem, Notification, TeamMember } from '../types';

export const supabaseService = {
  // Ventures ophalen
  async getVentures() {
    const { data, error } = await supabase.from('ventures').select('*');
    if (error) throw error;
    return data;
  },

  // Volledige state voor één venture laden
  async getVentureState(ventureId: string): Promise<VentureState> {
    const [venture, reports, tasks, content, notifications, team] = await Promise.all([
      supabase.from('ventures').select('*').eq('id', ventureId).single(),
      supabase.from('reports').select('*').eq('venture_id', ventureId).order('created_at', { ascending: false }),
      supabase.from('tasks').select('*').eq('venture_id', ventureId).order('created_at', { ascending: false }),
      supabase.from('content_calendar').select('*').eq('venture_id', ventureId).order('scheduled_date', { ascending: true }),
      supabase.from('notifications').select('*').eq('venture_id', ventureId).order('timestamp', { ascending: false }),
      supabase.from('team_members').select('*').eq('venture_id', ventureId)
    ]);

    if (venture.error) throw venture.error;

    return {
      venture: venture.data,
      reports: reports.data || [],
      tasks: tasks.data || [],
      contentCalendar: content.data || [],
      notifications: notifications.data || [],
      team: team.data || [],
      performanceData: [] // Optioneel
    };
  },

  // Taken CRUD
  async addTask(ventureId: string, task: Partial<Task>) {
    const { data, error } = await supabase.from('tasks').insert([{ ...task, venture_id: ventureId }]).select().single();
    if (error) throw error;
    return data;
  },

  async updateTaskStatus(taskId: string, status: Task['status']) {
    const { error } = await supabase.from('tasks').update({ status }).eq('id', taskId);
    if (error) throw error;
  },

  async deleteTask(taskId: string) {
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) throw error;
  },

  // Content Calendar CRUD
  async updateContentStatus(id: string, status: ContentItem['status']) {
    const { error } = await supabase.from('content_calendar').update({ status }).eq('id', id);
    if (error) throw error;
  }
};
