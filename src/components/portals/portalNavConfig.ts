import type { LucideIcon } from 'lucide-react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  ClipboardList,
  Crown,
  CreditCard,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  HelpCircle,
  Home,
  Layers,
  Library,
  Megaphone,
  MessageSquare,
  MonitorPlay,
  PenTool,
  Settings,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';

export type ActivePortalId =
  | 'student'
  | 'teacher'
  | 'parent'
  | 'school'
  | 'school_admin'
  | 'institute_admin';

export interface PortalSidebarItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badgeText?: string;
}

export interface PortalDefinition {
  id: ActivePortalId;
  title: string;
  subtitle: string;
  sidebarItems: PortalSidebarItem[];
}

export const PORTAL_NAV_DEFINITIONS: Record<ActivePortalId, PortalDefinition> = {
  student: {
    id: 'student',
    title: 'Student Portal',
    subtitle: 'Learn • Practice • Grow',
    sidebarItems: [
      { id: 'dashboard', label: 'Dashboard', icon: Home },
      { id: 'my-subjects', label: 'My Subjects', icon: BookOpen },
      { id: 'digital-classroom', label: 'Digital Classroom', icon: MonitorPlay },
      { id: 'practice-centre', label: 'Practice Centre', icon: PenTool },
      { id: 'ai-learning-zone', label: 'AI Learning Zone', icon: Bot },
      { id: 'daily-activity-zone', label: 'Daily Activity Zone', icon: Zap, badgeText: '20' },
      { id: 'daily-learning', label: 'Daily Learning', icon: CalendarDays },
      { id: 'homework', label: 'Homework', icon: ClipboardList },
      { id: 'worksheets', label: 'Worksheets', icon: FileText },
      { id: 'my-progress', label: 'My Progress', icon: Trophy },
      { id: 'rewards', label: 'Rewards', icon: Award },
      { id: 'help-support', label: 'Help & Support', icon: HelpCircle },
    ],
  },
  teacher: {
    id: 'teacher',
    title: 'Teacher Portal',
    subtitle: 'Teach Smart • Inspire Greatness',
    sidebarItems: [
      { id: 'dashboard', label: 'Dashboard', icon: Home },
      { id: 'my-classes', label: 'My Classes', icon: Users },
      { id: 'bulk-registration', label: 'Bulk Registration', icon: FileSpreadsheet },
      { id: 'lesson-planner', label: 'Lesson Planner', icon: CalendarDays },
      { id: 'daily-activity-zone', label: 'Daily Activity Zone', icon: Zap, badgeText: '20' },
      { id: 'teaching-tools', label: 'Teaching Tools', icon: Wrench, badgeText: '130' },
      { id: 'worksheets', label: 'Worksheets', icon: FileText },
      { id: 'question-papers', label: 'Question Papers', icon: FileSpreadsheet },
      { id: 'quiz-creator', label: 'Quiz Creator', icon: Trophy },
      { id: 'student-reports', label: 'Student Reports', icon: BarChart3 },
      { id: 'homework', label: 'Homework', icon: CheckSquare },
      { id: 'teaching-resources', label: 'Teaching Resources', icon: Library },
      { id: 'teacher-ai-tools', label: 'Teacher AI Tools', icon: Sparkles, badgeText: '40' },
      { id: 'professional-studio', label: 'Professional Studio', icon: Briefcase },
      { id: 'help-support', label: 'Help & Support', icon: HelpCircle },
    ],
  },
  parent: {
    id: 'parent',
    title: 'Parent Portal',
    subtitle: 'Stay Connected • Track Learning',
    sidebarItems: [
      { id: 'dashboard', label: 'Dashboard', icon: Home },
      { id: 'my-child', label: 'My Child', icon: UserCheck },
      { id: 'learning-progress', label: 'Learning Progress', icon: BarChart3 },
      { id: 'homework', label: 'Homework', icon: ClipboardList },
      { id: 'daily-activities', label: 'Daily Activities', icon: CalendarDays },
      { id: 'reports', label: 'Reports', icon: FileText },
      { id: 'announcements', label: 'Announcements', icon: Megaphone },
      { id: 'messages', label: 'Messages', icon: MessageSquare },
      { id: 'help-support', label: 'Help & Support', icon: HelpCircle },
    ],
  },
  school: {
    id: 'school',
    title: 'School Portal',
    subtitle: 'Manage School, Teachers, Students & Subscriptions',
    sidebarItems: [
      { id: 'dashboard', label: 'Dashboard', icon: Home },
      { id: 'school-profile', label: 'School Profile', icon: Building2 },
      { id: 'student-management', label: 'Student Management', icon: Users },
      { id: 'teacher-management', label: 'Teacher Management', icon: GraduationCap },
      { id: 'bulk-registration', label: 'Bulk Registration', icon: FileSpreadsheet },
      { id: 'subscription-management', label: 'Subscription Management', icon: Crown },
      { id: 'payments-razorpay', label: 'Payments & Razorpay', icon: CreditCard },
      { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'settings', label: 'Admin Settings', icon: Settings },
    ],
  },
  school_admin: {
    id: 'school_admin',
    title: 'College & School Portal',
    subtitle: 'Smart Campus • Digital Education',
    sidebarItems: [
      { id: 'dashboard', label: 'Dashboard', icon: Home },
      { id: 'student-management', label: 'Student Management', icon: Users },
      { id: 'teacher-management', label: 'Teacher Management', icon: GraduationCap },
      { id: 'bulk-registration', label: 'Bulk Registration', icon: FileSpreadsheet },
      { id: 'class-management', label: 'Class Management', icon: Layers },
      { id: 'academic-management', label: 'Academic Management', icon: BookOpen },
      { id: 'digital-classroom', label: 'Digital Classroom', icon: MonitorPlay },
      { id: 'homework-centre', label: 'Homework Centre', icon: ClipboardCheck },
      { id: 'examination-centre', label: 'Examination Centre', icon: Award },
      { id: 'reports', label: 'Reports', icon: BarChart3 },
      { id: 'announcements', label: 'Announcements', icon: Bell },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
  institute_admin: {
    id: 'institute_admin',
    title: 'Institute Portal',
    subtitle: 'Build Knowledge • Build Success',
    sidebarItems: [
      { id: 'dashboard', label: 'Dashboard', icon: Home },
      { id: 'student-management', label: 'Student Management', icon: Users },
      { id: 'faculty-management', label: 'Faculty Management', icon: ShieldCheck },
      { id: 'bulk-registration', label: 'Bulk Registration', icon: FileSpreadsheet },
      { id: 'courses', label: 'Courses', icon: GraduationCap, badgeText: '18' },
      { id: 'academic-resources', label: 'Academic Resources', icon: BookOpen },
      { id: 'teaching-resources', label: 'Teaching Resources', icon: Building2 },
      { id: 'examination-centre', label: 'Examination Centre', icon: Award },
      { id: 'performance-reports', label: 'Performance Reports', icon: FileText },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
};
