export type UserRole = 'pet_parent' | 'vet_admin' | 'admin' | 'clinic_staff';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    avatar: string;
    avatarUrl?: string;
    city: string;
    phone?: string;
    createdAt: string;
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
    imageUrls?: string[];
    rating: number;
    reviewCount: number;
    services: string[];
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
    age?: number;
    dateOfBirth?: string;
    sex: Gender;
    weight: number;
    avatar: string;
    avatarUrl?: string;
    primaryClinicId?: string;
    knownAllergies?: string[];
    chronicConditions?: string[];
    microchipId?: string;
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
    vetUserId?: string;
    datetime: string;
    reason: string;
    status: AppointmentStatus;
    notes?: string;
    createdAt: string;
    pet?: Pick<Pet, 'id' | 'name' | 'species' | 'breed' | 'avatarUrl'>;
    clinic?: Pick<Clinic, 'id' | 'name' | 'city' | 'phone'>;
}

export type ReminderType = 'vaccine' | 'deworming' | 'checkup' | 'medication' | 'grooming' | 'other';
export type ReminderStatus = 'pending' | 'done' | 'snoozed';

export interface Reminder {
    id: string;
    petId: string;
    clinicId?: string;
    title: string;
    type: ReminderType;
    dueAt: string;
    status: ReminderStatus;
    createdByUserId: string;
    notes?: string;
    isRecurring?: boolean;
    frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
    pet?: Pick<Pet, 'id' | 'name' | 'species' | 'avatarUrl'>;
}

export type RecordType = 'prescription' | 'lab_report' | 'bill' | 'vaccination' | 'other';

export interface HealthRecord {
    id: string;
    petId: string;
    clinicId?: string;
    clinicName?: string;
    type: RecordType;
    date: string;
    title: string;
    fileUrl: string;
    aiSummary?: string;
    aiRiskFlags?: string[];
    source: 'upload' | 'clinic_entry';
    createdAt: string;
}

// ─── NEW TYPES ────────────────────────────────────────────────────────────────

export interface Vaccination {
    id: string;
    petId: string;
    clinicId?: string;
    vaccineName: string;
    batchNo?: string;
    dateGiven: string;
    nextDueDate?: string;
    certificateUrl?: string;
    administeredBy?: string;
    createdAt: string;
}

export interface Medication {
    id: string;
    petId: string;
    clinicId?: string;
    name: string;
    dosage: string;
    frequency: string;
    startDate: string;
    endDate?: string;
    instructions?: string;
    isActive: boolean;
    createdAt: string;
}

export interface Consultation {
    id: string;
    appointmentId: string;
    petId: string;
    clinicId: string;
    vetUserId: string;
    date: string;
    chiefComplaint: string;
    clinicalNotes: string;
    diagnosis: string;
    treatmentPlan: string;
    followUpDate?: string;
    prescriptions?: Prescription[];
    pet?: Pick<Pet, 'id' | 'name' | 'species' | 'avatarUrl'>;
    createdAt: string;
}

export interface Prescription {
    id: string;
    consultationId: string;
    medicationName: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions?: string;
    pdfUrl?: string;
}

export interface InventoryItem {
    id: string;
    clinicId: string;
    name: string;
    barcode?: string;
    sku?: string;
    category: string;
    quantity: number;
    unit: string;
    reorderLevel: number;
    costPrice?: number;
    sellingPrice?: number;
    expiryDate?: string;
    supplier?: string;
    isLowStock?: boolean;
    createdAt: string;
}

export interface InventoryMovement {
    id: string;
    itemId: string;
    type: 'IN' | 'OUT' | 'ADJUSTMENT';
    quantity: number;
    reason?: string;
    createdAt: string;
}

export interface Payment {
    id: string;
    clinicId: string;
    petParentId?: string;
    amount: number;
    currency: string;
    status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    description: string;
    type: 'CONSULTATION' | 'SUBSCRIPTION' | 'GROOMING' | 'OTHER';
    createdAt: string;
}

export interface Conversation {
    id: string;
    petId: string;
    clinicId: string;
    petOwnerId?: string;
    createdAt: string;
    messages?: Message[];
    _count?: { messages: number };
}

export interface Message {
    id: string;
    conversationId: string;
    senderId: string;
    receiverId: string;
    text: string;
    fileUrl?: string;
    isRead: boolean;
    createdAt: string;
    sender?: Pick<User, 'id' | 'name' | 'avatarUrl' | 'role'>;
}

export interface WeightLog {
    id: string;
    petId: string;
    weight: number;
    recordedAt: string;
    notes?: string;
}

// ─── EXISTING TYPES ───────────────────────────────────────────────────────────

export interface AdoptionListing {
    id: string;
    shelterName: string;
    city: string;
    petName: string;
    species: Species;
    breed?: string;
    age: string;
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
    author?: Pick<User, 'id' | 'name' | 'avatarUrl' | 'city'>;
}

export interface CommunityComment {
    id: string;
    postId: string;
    authorUserId: string;
    body: string;
    createdAt: string;
    author?: Pick<User, 'id' | 'name' | 'avatarUrl'>;
}

export interface BlogPost {
    id: string;
    slug: string;
    title: string;
    summary: string;
    body: string;
    city?: string;
    tags: string[];
    authorName: string;
    publishedAt: string;
    coverImage: string;
}

export interface SubscriptionPlan {
    id: string;
    name: string;
    monthlyPrice: number;
    maxPets: number;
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
