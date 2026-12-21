export type UserRole = 'founder' | 'developer' | 'member';

export interface SocialLinks {
  youtube?: string;
  github?: string;
  roblox?: string;
  x?: string;
  discord?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  verified: boolean;
  avatar?: string | null;
  gender?: string | null;
  socials?: SocialLinks | null;
}

export interface TeamPresenceMember {
  name: string;
  avatar?: string | null;
  online: boolean;
  socials?: SocialLinks | null;
}

export interface DevlogComment {
  author: string;
  role: UserRole;
  time: string;
  text: string;
}

export interface DevlogPoll {
  question: string;
  options: string[];
}

export type DevlogCategory = 'Engine' | 'Gameplay' | 'Art & Audio' | 'Studio News';
export type DevlogTheme = 'blue' | 'orange' | 'navy';

export interface DevlogPost {
  id: string;
  title: string;
  category: DevlogCategory;
  theme: DevlogTheme;
  author: string;
  authorRole?: string;
  date: string;
  isoDate: string;
  summary: string;
  content: string;
  media?: string[];
  poll?: DevlogPoll | null;
  likes: number;
  likedBy?: string[];
  comments?: DevlogComment[];
}

export interface DeveloperApplication {
  id: string;
  userId: string;
  userEmail: string;
  name?: string;
  requestedRole: string;
  status: string;
  resume?: string;
  socials?: SocialLinks | null;
}

export type MeetingStatus = 'yet' | 'started' | 'ended';
export type MeetingType = 'Standup' | 'Build Review' | 'Design Sync' | 'Interview' | 'General';

export interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  duration?: number;
  agenda: string;
  link?: string;
  roomType?: 'external' | 'jitsi';
  meetingType?: MeetingType;
  host?: string;
  notes?: string;
  status: MeetingStatus;
  createdAt?: number;
  startedAt?: number;
  endedAt?: number;
}

export type TaskStatus = 'To Do' | 'In Progress' | 'Done';

export interface SprintTask {
  id: string;
  title: string;
  assignee: string;
  status: TaskStatus;
}

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  owner: string;
}

export interface ScheduleItem {
  id: string;
  title: string;
  date: string;
  time?: string;
  scope: 'team' | 'personal';
  owner: string;
  by?: string;
}

export interface DevLinkItem {
  id: string;
  url: string;
  yt: boolean;
  title: string;
  owner: string;
}

export interface DevToolsState {
  schedules: ScheduleItem[];
  links: DevLinkItem[];
  todos: TodoItem[];
}

export interface CloudStore {
  devlogs?: DevlogPost[];
  meetings?: Meeting[];
  tasks?: SprintTask[];
  notes?: string;
  logo?: string;
  devtools?: DevToolsState;
}

export interface CloudState {
  store: CloudStore;
  users: User[];
  applications: DeveloperApplication[];
  me: string | null;
  hasPassword: boolean;
  votes: Record<string, Record<string, number>>;
  myVotes: Record<string, string>;
  team: TeamPresenceMember[];
}

export type MainTab = 'home' | 'devlogs' | 'roadmap' | 'team';
export type AuthMode = 'login' | 'signup';
export type AuthStep = 'credentials' | 'otp' | 'password' | 'resume';

export type ToastType = 'info' | 'success' | 'orange' | 'error';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

export type TeamHubTab =
  | 'overview'
  | 'meetings'
  | 'sprint'
  | 'devtools'
  | 'notes'
  | 'applications'
  | 'account';
