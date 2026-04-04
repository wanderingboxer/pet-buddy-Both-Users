export type UserRole = 'pet_parent' | 'vet_admin' | 'admin' | 'clinic_staff';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  city: string; // For community features
  createdAt: string;
  // Mock auth only
  password?: string;
}

export interface Clinic {
  id: string;
  ownerUserId: string;
  name: string;
  city: string;
  area: string;
  address: string;
  phone: string;
  is24x7: boolean;
  hasEmergency: boolean;
  description: string;
  images: string[];
  rating: number;
  reviewCount: number;
  services: string[]; // e.g., ["Vaccination", "Surgeries"]
}

export interface ClinicStaff {
  id: string;
  clinicId: string;
  userId: string;
  role: 'doctor' | 'receptionist';
}

export type Species = 'Dog' | 'Cat' | 'Other';
export type Gender = 'Male' | 'Female';

export interface Pet {
  id: string;
  ownerUserId: string;
  name: string;
  species: Species;
  breed: string;
  age: number; // Years
  sex: Gender;
  weight: number; // kg
  avatar: string;
  primaryClinicId?: string; // Direct link to primary care
  knownAllergies?: string[];
  chronicConditions?: string[];
}

export interface PetClinicLink {
  id: string;
  petId: string;
  clinicId: string;
  relationshipType: 'primary' | 'referred' | 'visited';
  linkedAt: string;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  petId: string;
  clinicId: string;
  vetUserId?: string; // Specific doctor, optional
  datetime: string; // ISO string
  reason: string;
  status: AppointmentStatus;
  notes?: string; 
  createdAt: string;
}

export type ReminderType = 'vaccine' | 'deworming' | 'checkup' | 'medication' | 'grooming' | 'other';
export type ReminderStatus = 'pending' | 'done' | 'snoozed';

export interface Reminder {
  id: string;
  petId: string;
  clinicId?: string; // If set by a clinic
  title: string;
  type: ReminderType;
  dueAt: string;
  status: ReminderStatus;
  createdByUserId: string;
  notes?: string;
  isRecurring?: boolean;
  frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

export type RecordType = 'prescription' | 'lab_report' | 'bill' | 'vaccination' | 'other';

export interface HealthRecord {
  id: string;
  petId: string;
  clinicId?: string; // If created by valid clinic or linked to one
  clinicName?: string; // Fallback if no ID
  type: RecordType;
  date: string;
  title: string;
  fileUrl: string;
  aiSummary?: string;
  aiRiskFlags?: string[]; // e.g., ["High Fever", "Abnormal WBC"]
  source: 'upload' | 'clinic_entry';
  createdAt: string;
}

export interface AdoptionListing {
  id: string;
  shelterName: string;
  city: string;
  petName: string;
  species: Species;
  breed?: string;
  age: string; // e.g. "2 months"
  gender: Gender;
  description: string;
  contactPhone: string;
  images: string[];
  status: 'available' | 'adopted';
  postedAt: string;
}

export interface CommunityPost {
  id: string;
  authorUserId: string;
  city: string;
  title: string;
  body: string;
  tags: string[];
  likes: number;
  commentsCount: number;
  imageUrl?: string;
  createdAt: string;
}

export interface CommunityComment {
  id: string;
  postId: string;
  authorUserId: string;
  body: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string; // Markdown or HTML
  city?: string; // For geo-targeting
  tags: string[];
  authorName: string;
  publishedAt: string;
  coverImage: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  monthlyPrice: number;
  maxPets: number; // For clinics? No, clinic plans.
  maxAIReportsPerMonth: number;
  features: string[];
}

export type SubscriptionStatus = 'active' | 'past_due' | 'cancelled' | 'trialing';

export interface ClinicSubscription {
  id: string;
  clinicId: string;
  planId: string;
  status: SubscriptionStatus;
  periodStart: string;
  periodEnd: string;
}
