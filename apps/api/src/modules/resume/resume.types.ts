export interface ExtractedSocialLink {
  platform: string;
  url: string;
}

export interface ExtractedProfile {
  name: string;
  headline: string;
  bio: string;
  email: string;
  phone?: string;
  location?: string;
  socialLinks?: ExtractedSocialLink[];
}

export interface ExtractedSkill {
  name: string;
  category: "FRONTEND" | "BACKEND" | "DEVOPS" | "DATABASE" | "TOOLS";
  proficiency: number;
}

export interface ExtractedExperience {
  role: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string | null;
  current: boolean;
  highlights: string[];
}

export interface ExtractedEducation {
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate?: string | null;
  grade?: string;
}

export interface ExtractedCertification {
  title: string;
  issuer: string;
  issueDate?: string;
  credentialId?: string;
  url?: string;
}

export interface ExtractedAchievement {
  title: string;
  description: string;
  date?: string;
  proofUrl?: string;
}

export interface ExtractedProject {
  title: string;
  slug: string;
  tagline: string;
  description: string;
  techStack: string[];
  thumbnailUrl?: string;
  liveUrl?: string;
  githubUrl?: string;
  featured?: boolean;
}

export interface ExtractedWebsiteCopy {
  brandName?: string;
  availabilityText?: string;
  heroHeadline?: string;
  heroSubtitle?: string;
  seoTitle?: string;
  seoDescription?: string;
  recommendedThemeId?: string;
  metrics?: { value: string; label: string }[];
}

export interface ExtractedResumeData {
  profile?: ExtractedProfile;
  skills?: ExtractedSkill[];
  experience?: ExtractedExperience[];
  education?: ExtractedEducation[];
  certifications?: ExtractedCertification[];
  achievements?: ExtractedAchievement[];
  projects?: ExtractedProject[];
  website?: ExtractedWebsiteCopy;
  replaceExisting?: boolean;
}
