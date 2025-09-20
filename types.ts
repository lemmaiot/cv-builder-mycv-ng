export type Template = 'modern' | 'classic';

export interface PersonalInfo {
  fullName: string;
  professionalTitle: string;
  email: string;
  phone: string;
  address: string;
  linkedin: string;
  dateOfBirth: string;
  stateOfOrigin: string;
  photo: string | null;
}

export interface WorkExperience {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  responsibilities: string;
}

export interface Education {
  id:string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  gradYear: string;
}

export interface Skill {
  id: string;
  name: string;
}

export interface Referee {
  id: string;
  name: string;
  title: string;
  company: string;
  phone: string;
  email: string;
}

export interface CustomSection {
  id: string;
  title: string;
  content: string;
}

export interface Design {
  primaryColor: string;
  accentColor: string;
}

export interface CVData {
  personalInfo: PersonalInfo;
  summary: string;
  experience: WorkExperience[];
  education: Education[];
  skills: Skill[];
  referees: Referee[];
  customSections: CustomSection[];
  design: Design;
}