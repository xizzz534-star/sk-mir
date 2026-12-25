export type UnitType = 'APARTMENT' | 'OFFICE' | 'STORAGE';
export type UnitStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD';
export type LeadType = 'VIEWING' | 'PLAN' | 'BOOKING' | 'CONTACT' | 'MORTGAGE';
export type LeadStatus = 'NEW' | 'IN_PROGRESS' | 'DONE';
export type DocumentCategory = 'PERMIT' | 'PROJECT_DECLARATION' | 'EXPERTISE' | 'OTHER';

export interface UnitDTO {
  id: string;
  buildingId: string;
  number: string;
  type: UnitType;
  rooms: number | null;
  floor: number;
  area: number;
  livingArea: number | null;
  kitchenArea: number | null;
  price: number;
  pricePerMeter: number | null;
  status: UnitStatus;
  layoutImage: string | null;
  description: string | null;
  features: string[];
  ceilingHeight: number | null;
  balcony: string | null;
  bathroom: string | null;
  windowView: string | null;
  sortOrder: number;
}

export interface ProgressUpdateDTO {
  id: string;
  buildingId: string;
  month: string;
  title: string;
  description: string | null;
  imageUrl: string;
  isPublished: boolean;
  sortOrder: number;
}

export interface DocumentDTO {
  id: string;
  buildingId: string;
  title: string;
  category: DocumentCategory;
  fileUrl: string;
  fileName: string | null;
  fileSize: string | null;
  sortOrder: number;
}

export interface BuildingDTO {
  id: string;
  projectId: string;
  name: string;
  slug: string;
  floors: number;
  completionDate: string;
  description: string | null;
  progress: number;
  sortOrder: number;
  units: UnitDTO[];
  progressUpdates: ProgressUpdateDTO[];
  documents: DocumentDTO[];
}

export interface Advantage {
  title: string;
  text: string;
}

export interface FaqDTO {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface ProjectDTO {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  tagline: string;
  description: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  mapZoom: number;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  usp: string[];
  advantages: Advantage[];
  phone: string;
  phoneSales: string | null;
  email: string;
  telegram: string | null;
  whatsapp: string | null;
  metrikaId: string | null;
  ogImage: string | null;
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: number;
  buildings: BuildingDTO[];
  faqs: FaqDTO[];
}

export interface LeadDTO {
  id: string;
  projectId: string | null;
  buildingId: string | null;
  unitId: string | null;
  type: LeadType;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  source: string | null;
  pageUrl: string | null;
  status: LeadStatus;
  emailSent: boolean;
  telegramSent: boolean;
  n8nSent: boolean;
  notifyError: string | null;
  createdAt: string;
  unit?: { id: string; number: string; type: UnitType; rooms: number | null; area: number; price: number } | null;
  building?: { id: string; name: string } | null;
  project?: { id: string; name: string; slug: string } | null;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}
