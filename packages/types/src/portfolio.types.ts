export interface ProfileData {
  name: string;
  headline: string;
  bio: string;
  avatarUrl: string;
  location: string;
  email: string;
  phone?: string;
}

export interface SkillItem {
  id: string;
  category: "FRONTEND" | "BACKEND" | "DEVOPS" | "DATABASE" | "TOOLS";
  name: string;
  proficiency: number;
  iconName?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  highlights: string[];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}
