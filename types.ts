
// Add ChannelConfig interface for channel-specific AI instructions and reporting templates
export interface ChannelConfig {
  reportTemplate: string;
  displayPrompt: string;
}

export interface CurrentVenture {
  id: string;
  name: string;
  director_name: string;
  logo_url: string;
  primary_color: string;
  industry?: string;
  website?: string;
  description?: string;
  channels?: string[]; 
  // Add channelConfigs to CurrentVenture
  channelConfigs?: Record<string, ChannelConfig>;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'task' | 'report' | 'system';
  timestamp: string;
  read: boolean;
}

export type PortalRole = 'SuperAdmin' | 'ClientDirector';

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  role: PortalRole;
  ventureId?: string; 
  avatar_url: string;
}

export type UserRole = 'Owner' | 'Admin' | 'Editor' | 'Viewer';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar_url: string;
  status: 'active' | 'invited';
  last_login: string;
}

export interface Report {
  id: string;
  title: string;
  period: string;
  report_date: string; 
  type: 'social' | 'web' | 'mail';
  channel?: string;
  fileType?: 'pdf' | 'docx' | 'txt' | 'csv' | 'json'; 
  download_url: string;
  created_at: string;
  textContent?: string;
  // Add isReportingSource to track which documents are used for the analytics dashboard
  isReportingSource?: boolean;
}

// Add PerformanceMetric interface for charting and KPI tracking
export interface PerformanceMetric {
  date: string;
  value: number;
  label: string;
}

// Add LinkedInReport interface for LinkedIn-specific data parsing
export interface LinkedInReport {
  date: string;
  impressions: number;
  clicks: number;
  interactions: number;
  followers: number;
}

// Add PinterestPinData interface for Pinterest-specific analysis
export interface PinterestPinData {
  title: string;
  impressions: number;
  saves: number;
  clicks: number;
  ctr: number;
  advice: string;
}

export interface VentureState {
  venture: CurrentVenture;
  reports: Report[];
  contentCalendar: ContentItem[];
  team: TeamMember[];
  tasks: Task[];
  notifications: Notification[];
  // Add performanceData to VentureState
  performanceData: PerformanceMetric[];
}

export interface DashboardData {
  ventures: Record<string, VentureState>;
  users: PortalUser[];
}

export interface ContentItem {
  id: string;
  title: string;
  channel: string; 
  scheduled_date: string;
  status: 'draft' | 'scheduled' | 'published';
  preview_text: string;
  image_url?: string; 
  external_url?: string; 
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'done';
  requested_by_client: boolean;
  created_at: string;
}
