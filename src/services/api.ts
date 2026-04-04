import {
    User, Clinic, Pet, Appointment, Reminder, HealthRecord,
    AdoptionListing, CommunityPost, BlogPost, ClinicStaff,
    PetClinicLink, Species, Gender, AppointmentStatus
} from '../types';

// --- In-Memory Database ---
class MockDB {
    users: User[] = [];
    clinics: Clinic[] = [];
    clinicStaff: ClinicStaff[] = [];
    pets: Pet[] = [];
    petClinicLinks: PetClinicLink[] = [];
    appointments: Appointment[] = [];
    reminders: Reminder[] = [];
    healthRecords: HealthRecord[] = [];
    adoptionListings: AdoptionListing[] = [];
    communityPosts: CommunityPost[] = [];
    blogPosts: BlogPost[] = [];

    constructor() {
        this.seed();
    }

    private seed() {
        // Users
        this.users.push(
            {
                id: 'user_demo',
                name: 'Priya Sharma',
                email: 'demo@petbuddy.in',
                role: 'pet_parent',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
                city: 'Delhi',
                createdAt: new Date().toISOString(),
                password: '123'
            },
            {
                id: 'user_vet',
                name: 'Dr. Aayush Nigam',
                email: 'vet@petbuddy.in',
                role: 'vet_admin',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DrAayush',
                city: 'Delhi',
                createdAt: new Date().toISOString(),
                password: '123'
            }
        );

        // Clinics
        this.clinics.push(
            {
                id: 'clinic_1',
                ownerUserId: 'user_vet',
                name: 'Happy Paws Clinic',
                city: 'Delhi',
                area: 'Vasant Vihar',
                address: '123, Vasant Vihar, New Delhi – 110057',
                phone: '+91 98765 43210',
                is24x7: true,
                hasEmergency: true,
                description: 'Comprehensive veterinary care for dogs and cats in South Delhi. Specialising in surgery, dentistry, and preventive healthcare.',
                images: ['https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&q=80&w=1000'],
                rating: 4.8,
                reviewCount: 124,
                services: ['Vaccination', 'Surgery', 'Grooming', 'Dentistry', 'Emergency Care']
            },
            {
                id: 'clinic_2',
                ownerUserId: 'user_vet2',
                name: 'PetCare Mumbai',
                city: 'Mumbai',
                area: 'Bandra West',
                address: '45-B, Hill Road, Bandra West, Mumbai – 400050',
                phone: '+91 99887 76655',
                is24x7: false,
                hasEmergency: true,
                description: 'Premium pet clinic in Bandra offering modern diagnostics, orthopedics, and exotic animal care.',
                images: ['https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=1000'],
                rating: 4.6,
                reviewCount: 87,
                services: ['Vaccination', 'Orthopaedics', 'Exotic Animal Care', 'Lab Diagnostics']
            },
            {
                id: 'clinic_3',
                ownerUserId: 'user_vet3',
                name: 'Bangalore Animal Hospital',
                city: 'Bangalore',
                area: 'Indiranagar',
                address: '12th Main, HAL 2nd Stage, Indiranagar, Bangalore – 560038',
                phone: '+91 80 4567 8901',
                is24x7: true,
                hasEmergency: false,
                description: 'One of Bangalore\'s most trusted pet hospitals with a dedicated ICU and 24x7 outpatient services.',
                images: ['https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&q=80&w=1000'],
                rating: 4.5,
                reviewCount: 203,
                services: ['ICU', 'Vaccination', 'Dermatology', 'Ophthalmology', 'Surgery']
            }
        );

        // Pets
        this.pets.push(
            {
                id: 'pet_1',
                ownerUserId: 'user_demo',
                name: 'Sheru',
                species: 'Dog',
                breed: 'Indie Pariah',
                age: 4,
                sex: 'Male',
                weight: 18,
                avatar: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=400',
                primaryClinicId: 'clinic_1',
                knownAllergies: ['Chicken'],
                chronicConditions: []
            },
            {
                id: 'pet_2',
                ownerUserId: 'user_demo',
                name: 'Mimi',
                species: 'Cat',
                breed: 'Persian Mix',
                age: 2,
                sex: 'Female',
                weight: 4,
                avatar: 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?auto=format&fit=crop&q=80&w=400',
                primaryClinicId: 'clinic_1',
                knownAllergies: [],
                chronicConditions: ['Hairball prone']
            }
        );

        // Clinic links
        this.petClinicLinks.push(
            { id: 'link_1', petId: 'pet_1', clinicId: 'clinic_1', relationshipType: 'primary', linkedAt: new Date().toISOString() },
            { id: 'link_2', petId: 'pet_2', clinicId: 'clinic_1', relationshipType: 'primary', linkedAt: new Date().toISOString() }
        );

        const now = Date.now();
        // Appointments
        this.appointments.push(
            {
                id: 'appt_1',
                petId: 'pet_1',
                clinicId: 'clinic_1',
                vetUserId: 'user_vet',
                datetime: new Date(now + 86400000).toISOString(),
                reason: 'Annual Checkup',
                status: 'confirmed',
                createdAt: new Date().toISOString()
            },
            {
                id: 'appt_2',
                petId: 'pet_2',
                clinicId: 'clinic_1',
                vetUserId: 'user_vet',
                datetime: new Date(now + 3 * 86400000).toISOString(),
                reason: 'Grooming & Nail Trim',
                status: 'pending',
                createdAt: new Date().toISOString()
            },
            {
                id: 'appt_3',
                petId: 'pet_1',
                clinicId: 'clinic_1',
                vetUserId: 'user_vet',
                datetime: new Date(now - 200 * 86400000).toISOString(),
                reason: 'Tick Fever Treatment',
                status: 'completed',
                createdAt: new Date(now - 201 * 86400000).toISOString()
            }
        );

        // Reminders
        this.reminders.push(
            {
                id: 'rem_1',
                petId: 'pet_1',
                clinicId: 'clinic_1',
                title: 'Rabies Booster Vaccine',
                type: 'vaccine',
                dueAt: new Date(now + 15 * 86400000).toISOString().split('T')[0],
                status: 'pending',
                createdByUserId: 'user_vet',
            },
            {
                id: 'rem_2',
                petId: 'pet_2',
                clinicId: 'clinic_1',
                title: 'Monthly Deworming',
                type: 'deworming',
                dueAt: new Date(now - 3 * 86400000).toISOString().split('T')[0],
                status: 'pending',
                createdByUserId: 'user_vet',
            },
            {
                id: 'rem_3',
                petId: 'pet_1',
                title: 'Flea & Tick Spot-on Treatment',
                type: 'medication',
                dueAt: new Date(now + 5 * 86400000).toISOString().split('T')[0],
                status: 'pending',
                createdByUserId: 'user_demo',
            }
        );

        // Health records
        this.healthRecords.push(
            {
                id: 'rec_1',
                petId: 'pet_1',
                clinicId: 'clinic_1',
                clinicName: 'Happy Paws Clinic',
                type: 'lab_report',
                date: new Date(now - 30 * 86400000).toISOString().split('T')[0],
                title: 'Complete Blood Count (CBC)',
                fileUrl: 'https://placehold.co/600x400?text=CBC+Report',
                aiSummary: 'Sheru\'s CBC shows all values within normal ranges. Slight elevation in WBC (11.2K) suggests a mild immune response, possibly from the recent tick exposure. No anaemia. Platelet count is healthy.',
                aiRiskFlags: ['Mild WBC elevation — monitor for tick fever symptoms', 'Schedule follow-up in 2 weeks'],
                source: 'clinic_entry',
                createdAt: new Date(now - 30 * 86400000).toISOString()
            },
            {
                id: 'rec_2',
                petId: 'pet_2',
                clinicId: 'clinic_1',
                clinicName: 'Happy Paws Clinic',
                type: 'vaccination',
                date: new Date(now - 60 * 86400000).toISOString().split('T')[0],
                title: 'FVRCP Vaccination',
                fileUrl: 'https://placehold.co/600x400?text=Vaccine+Record',
                source: 'clinic_entry',
                createdAt: new Date(now - 60 * 86400000).toISOString()
            }
        );

        // Blog posts
        this.blogPosts.push(
            {
                id: 'blog_1',
                slug: 'dog-vaccination-schedule-india-2026',
                title: 'Dog Vaccination Schedule in India 2026 — Complete Guide',
                summary: 'A complete, vet-verified guide to puppy and adult dog vaccination timelines in India, including core vaccines, boosters, and monsoon risks.',
                body: `## Why Vaccinations Matter\n\nDogs in India face unique disease pressures — high canine distemper prevalence, leptospirosis from monsoon flooding, and tick-borne diseases. A correct vaccination schedule is the single most important health decision you make for your dog.\n\n## Core Vaccines (All Dogs)\n\n| Vaccine | First Dose | Booster | Frequency |\n|---|---|---|---|\n| Parvovirus + Distemper (DHPPiL) | 6–8 weeks | 10–12 weeks, 14–16 weeks | Annual |\n| Rabies | 12–16 weeks | 1 year later | Every 3 years |\n| Leptospirosis | 12 weeks | 16 weeks | Annual |\n\n## Monsoon Special\n\nLeptospirosis risk spikes in July–September. Ask your vet about an early June booster if you live in flood-prone areas like Mumbai, Kolkata, or Chennai.\n\n## Cost in India (2026)\n\n- DHPPiL: ₹500–₹1,200 per dose\n- Rabies: ₹300–₹600\n- 9-in-1 combo: ₹1,200–₹2,500\n\nAlways use licensed vaccines. Ask your vet for a vaccination card — Pet Buddy can store it digitally in your Health Vault.`,
                tags: ['Vaccination', 'Dogs', 'Puppies', 'Preventive Care'],
                city: 'Delhi',
                authorName: 'Dr. Aayush Nigam, BVSc',
                publishedAt: new Date(now - 10 * 86400000).toISOString(),
                coverImage: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&q=80&w=1200'
            },
            {
                id: 'blog_2',
                slug: 'monsoon-pet-care-delhi-tips',
                title: 'Monsoon Pet Care Tips for Delhi Dogs and Cats',
                summary: 'Everything pet parents in Delhi need to know about keeping dogs and cats safe, dry, and healthy during the monsoon season.',
                body: `## Delhi's Monsoon Is Tough on Pets\n\nJuly to September brings flooding in low-lying colonies, mosquito explosions, and a 300% spike in tick fever cases at clinics across NCR. Here's your complete survival guide.\n\n## Dogs\n\n**After every walk:**\n- Wipe paws with a damp cloth, then dry\n- Check between toe pads for ticks (they love moist spots)\n- Never let your dog drink from puddles — leptospirosis risk\n\n**Diet:**\n- Reduce kibble if your dog is less active during heavy rain\n- Add a probiotic — humidity upsets gut flora in sensitive dogs\n\n## Cats\n\n- Keep indoor cats away from open windows and wet floors\n- Persian and other long-haired cats are prone to fungal skin infections in humidity — brush daily and consider a 2-weekly bath\n- Hairball risk increases — add a hairball paste to their diet\n\n## Monsoon Emergencies\n\n- Tick fever signs: lethargy, fever, pale gums → visit a vet SAME DAY\n- Snake bites: more common in ground-floor apartments with gardens during monsoon\n- Leptospirosis: fever + jaundice + vomiting after rain exposure → emergency\n\nSet a reminder in Pet Buddy for your monthly tick prevention treatment before monsoon starts.`,
                tags: ['Monsoon', 'Health', 'Dogs', 'Cats', 'Delhi'],
                city: 'Delhi',
                authorName: 'Pet Buddy Editorial Team',
                publishedAt: new Date(now - 5 * 86400000).toISOString(),
                coverImage: 'https://images.unsplash.com/photo-1534361960057-19f4434a4a36?auto=format&fit=crop&q=80&w=1200'
            },
            {
                id: 'blog_3',
                slug: 'how-to-read-pet-lab-report-ai-explains',
                title: 'How to Read Your Pet\'s Lab Report — Pet Buddy AI Explains',
                summary: 'Lab reports for pets look intimidating. Pet Buddy AI breaks down CBC, biochemistry panels, and what each value means in plain language.',
                body: `## Lab Reports Don't Have to Be Scary\n\nMost pet parents get handed a printed CBC or biochemistry report at the vet and have no idea what any of it means. Pet Buddy AI can now summarise these for you — here's what the key values mean.\n\n## Complete Blood Count (CBC)\n\n| Value | What It Measures | Worry if... |\n|---|---|---|\n| WBC | White blood cells — immune response | Too high: infection/inflammation. Too low: immune suppression |\n| RBC / Haemoglobin | Red blood cells | Low: anaemia |\n| Platelets | Clotting ability | Low: tick fever, auto-immune |\n| PCV / HCT | Hydration + RBC concentration | Low: dehydration or anemia |\n\n## Biochemistry Panel\n\n| Value | What It Measures | Worry if... |\n|---|---|---|\n| ALT / SGPT | Liver enzyme | Elevated: liver stress (check diet, medications) |\n| Creatinine / BUN | Kidney function | Elevated: dehydration or kidney disease |\n| Blood Glucose | Diabetes screening | High after fasting: possible diabetes |\n\n## How Pet Buddy AI Helps\n\nUpload your pet's lab report to Health Vault. Pet Buddy AI will:\n1. Identify every abnormal value\n2. Explain what it might mean in plain language\n3. Flag anything that needs urgent vet attention\n4. Track trends over time across multiple reports\n\nYour vet always has the final word, but AI helps you ask better questions.`,
                tags: ['AI', 'Health Records', 'Lab Reports', 'Pet Parents'],
                authorName: 'Pet Buddy Editorial Team',
                publishedAt: new Date(now - 2 * 86400000).toISOString(),
                coverImage: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1200'
            }
        );
    }
}

const db = new MockDB();

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
    // ── Auth & Users ──────────────────────────────────────────────
    getUserByEmail: async (email: string): Promise<User | undefined> => {
        await delay(300);
        return db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    },

    createUser: async (user: Omit<User, 'id' | 'createdAt'>): Promise<User> => {
        await delay(500);
        const newUser: User = { ...user, id: `user_${Date.now()}`, createdAt: new Date().toISOString() };
        db.users.push(newUser);
        return newUser;
    },

    updateUser: async (id: string, updates: Partial<User>): Promise<User> => {
        await delay(300);
        const idx = db.users.findIndex(u => u.id === id);
        if (idx === -1) throw new Error('User not found');
        db.users[idx] = { ...db.users[idx], ...updates };
        return db.users[idx];
    },

    // ── Clinics ───────────────────────────────────────────────────
    getClinicById: async (id: string): Promise<Clinic | undefined> => {
        await delay(200);
        return db.clinics.find(c => c.id === id);
    },

    getClinicByOwnerId: async (ownerId: string): Promise<Clinic | undefined> => {
        await delay(200);
        return db.clinics.find(c => c.ownerUserId === ownerId);
    },

    getAllClinics: async (): Promise<Clinic[]> => {
        await delay(300);
        return [...db.clinics];
    },

    getClinicsByCity: async (city: string): Promise<Clinic[]> => {
        await delay(300);
        if (!city) return [...db.clinics];
        return db.clinics.filter(c => c.city.toLowerCase() === city.toLowerCase());
    },

    createClinic: async (clinic: Omit<Clinic, 'id'>): Promise<Clinic> => {
        await delay(500);
        const newClinic: Clinic = { ...clinic, id: `clinic_${Date.now()}` };
        db.clinics.push(newClinic);
        return newClinic;
    },

    updateClinic: async (id: string, updates: Partial<Clinic>): Promise<Clinic> => {
        await delay(400);
        const idx = db.clinics.findIndex(c => c.id === id);
        if (idx === -1) throw new Error('Clinic not found');
        db.clinics[idx] = { ...db.clinics[idx], ...updates };
        return db.clinics[idx];
    },

    // ── Pets ──────────────────────────────────────────────────────
    getPetsByOwner: async (ownerId: string): Promise<Pet[]> => {
        await delay(200);
        return db.pets.filter(p => p.ownerUserId === ownerId);
    },

    getPetsByClinic: async (clinicId: string): Promise<Pet[]> => {
        await delay(300);
        const linkedIds = db.petClinicLinks.filter(l => l.clinicId === clinicId).map(l => l.petId);
        const apptIds = db.appointments.filter(a => a.clinicId === clinicId).map(a => a.petId);
        const allIds = Array.from(new Set([...linkedIds, ...apptIds]));
        return db.pets.filter(p => allIds.includes(p.id));
    },

    createPet: async (pet: Omit<Pet, 'id'>): Promise<Pet> => {
        await delay(400);
        const newPet: Pet = { ...pet, id: `pet_${Date.now()}` };
        db.pets.push(newPet);
        return newPet;
    },

    updatePet: async (id: string, updates: Partial<Pet>): Promise<Pet> => {
        await delay(300);
        const idx = db.pets.findIndex(p => p.id === id);
        if (idx === -1) throw new Error('Pet not found');
        db.pets[idx] = { ...db.pets[idx], ...updates };
        return db.pets[idx];
    },

    deletePet: async (id: string): Promise<void> => {
        await delay(300);
        db.pets = db.pets.filter(p => p.id !== id);
    },

    // ── Pet-Clinic Links ──────────────────────────────────────────
    getPetClinicLinks: async (userId: string): Promise<PetClinicLink[]> => {
        await delay(200);
        const userPetIds = db.pets.filter(p => p.ownerUserId === userId).map(p => p.id);
        return db.petClinicLinks.filter(l => userPetIds.includes(l.petId));
    },

    createPetClinicLink: async (link: Omit<PetClinicLink, 'id' | 'linkedAt'>): Promise<PetClinicLink> => {
        await delay(300);
        const existing = db.petClinicLinks.find(l => l.petId === link.petId && l.clinicId === link.clinicId);
        if (existing) return existing;
        const newLink: PetClinicLink = { ...link, id: `link_${Date.now()}`, linkedAt: new Date().toISOString() };
        db.petClinicLinks.push(newLink);
        return newLink;
    },

    removePetClinicLink: async (petId: string, clinicId: string): Promise<void> => {
        await delay(200);
        db.petClinicLinks = db.petClinicLinks.filter(l => !(l.petId === petId && l.clinicId === clinicId));
    },

    // ── Appointments ──────────────────────────────────────────────
    getAppointments: async (filters: { userId?: string; clinicId?: string; petId?: string }): Promise<Appointment[]> => {
        await delay(300);
        let results = [...db.appointments];
        if (filters.petId) results = results.filter(a => a.petId === filters.petId);
        if (filters.clinicId) results = results.filter(a => a.clinicId === filters.clinicId);
        if (filters.userId) {
            const userPets = db.pets.filter(p => p.ownerUserId === filters.userId).map(p => p.id);
            results = results.filter(a => userPets.includes(a.petId));
        }
        return results.sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());
    },

    createAppointment: async (appt: Omit<Appointment, 'id' | 'createdAt' | 'status'>): Promise<Appointment> => {
        await delay(400);
        const newAppt: Appointment = { ...appt, id: `appt_${Date.now()}`, status: 'pending', createdAt: new Date().toISOString() };
        db.appointments.push(newAppt);
        return newAppt;
    },

    updateAppointmentStatus: async (id: string, status: AppointmentStatus): Promise<Appointment> => {
        await delay(200);
        const idx = db.appointments.findIndex(a => a.id === id);
        if (idx === -1) throw new Error('Appointment not found');
        db.appointments[idx].status = status;
        return db.appointments[idx];
    },

    // ── Reminders ─────────────────────────────────────────────────
    getReminders: async (filters: { userId?: string; clinicId?: string; petId?: string }): Promise<Reminder[]> => {
        await delay(200);
        let results = [...db.reminders];
        if (filters.petId) results = results.filter(r => r.petId === filters.petId);
        if (filters.clinicId) results = results.filter(r => r.clinicId === filters.clinicId);
        if (filters.userId) {
            const userPets = db.pets.filter(p => p.ownerUserId === filters.userId).map(p => p.id);
            results = results.filter(r => userPets.includes(r.petId));
        }
        return results.sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
    },

    createReminder: async (reminder: Omit<Reminder, 'id'>): Promise<Reminder> => {
        await delay(300);
        const newReminder: Reminder = { ...reminder, id: `rem_${Date.now()}` };
        db.reminders.push(newReminder);
        return newReminder;
    },

    updateReminderStatus: async (id: string, status: Reminder['status']): Promise<Reminder> => {
        await delay(200);
        const idx = db.reminders.findIndex(r => r.id === id);
        if (idx === -1) throw new Error('Reminder not found');
        db.reminders[idx].status = status;
        return db.reminders[idx];
    },

    // ── Health Records ────────────────────────────────────────────
    getHealthRecords: async (petId: string): Promise<HealthRecord[]> => {
        await delay(300);
        return db.healthRecords.filter(r => r.petId === petId)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },

    createHealthRecord: async (record: Omit<HealthRecord, 'id' | 'createdAt'>): Promise<HealthRecord> => {
        await delay(500);
        const newRecord: HealthRecord = { ...record, id: `rec_${Date.now()}`, createdAt: new Date().toISOString() };
        db.healthRecords.push(newRecord);
        return newRecord;
    },

    // ── Community ─────────────────────────────────────────────────
    getCommunityPosts: async (city?: string): Promise<CommunityPost[]> => {
        await delay(300);
        return db.communityPosts;
    },

    // ── Blog ──────────────────────────────────────────────────────
    getBlogPosts: async (): Promise<BlogPost[]> => {
        await delay(200);
        return db.blogPosts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    },

    getBlogPostBySlug: async (slug: string): Promise<BlogPost | undefined> => {
        await delay(200);
        return db.blogPosts.find(p => p.slug === slug);
    },
};
