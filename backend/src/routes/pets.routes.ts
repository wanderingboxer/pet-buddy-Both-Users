import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

const petSchema = z.object({
    name: z.string().min(1),
    species: z.enum(['DOG', 'CAT', 'OTHER']),
    breed: z.string().default(''),
    sex: z.enum(['MALE', 'FEMALE']),
    weight: z.number().positive(),
    dateOfBirth: z.string().optional(),
    avatarUrl: z.string().optional(),
    knownAllergies: z.array(z.string()).optional(),
    chronicConditions: z.array(z.string()).optional(),
    microchipId: z.string().optional(),
    primaryClinicId: z.string().optional(),
});

// GET /api/pets — current user's pets OR clinic's patients
router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const { clinicId } = req.query;

        if (clinicId) {
            // Vet fetching patients
            const links = await prisma.petClinicLink.findMany({
                where: { clinicId: clinicId as string },
                include: {
                    pet: {
                        include: {
                            owner: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true } },
                            healthRecords: { orderBy: { date: 'desc' }, take: 5 },
                            vaccinations: { orderBy: { dateGiven: 'desc' }, take: 3 },
                            medications: { where: { isActive: true } },
                        }
                    }
                }
            });
            res.json({ pets: links.map(l => l.pet) });
            return;
        }

        const pets = await prisma.pet.findMany({
            where: { ownerUserId: req.user!.userId },
            include: {
                clinicLinks: { include: { clinic: { select: { id: true, name: true, city: true } } } },
                vaccinations: { orderBy: { dateGiven: 'desc' }, take: 3 },
                medications: { where: { isActive: true } },
            },
            orderBy: { createdAt: 'asc' }
        });

        res.json({ pets });
    } catch (error) {
        console.error('Get pets error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/pets/:id
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const pet = await prisma.pet.findFirst({
            where: { id: req.params.id },
            include: {
                owner: { select: { id: true, name: true, email: true, phone: true } },
                clinicLinks: { include: { clinic: { select: { id: true, name: true, city: true, phone: true } } } },
                healthRecords: { orderBy: { date: 'desc' } },
                vaccinations: { orderBy: { dateGiven: 'desc' } },
                medications: { orderBy: { startDate: 'desc' } },
                reminders: { where: { status: 'PENDING' }, orderBy: { dueAt: 'asc' } },
                weightLogs: { orderBy: { recordedAt: 'asc' } },
            }
        });

        if (!pet) {
            res.status(404).json({ error: 'Pet not found' });
            return;
        }

        res.json({ pet });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/pets
router.post('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const data = petSchema.parse(req.body);
        const pet = await prisma.pet.create({
            data: {
                ...data,
                ownerUserId: req.user!.userId,
                dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
                knownAllergies: data.knownAllergies || [],
                chronicConditions: data.chronicConditions || [],
            }
        });
        res.status(201).json({ pet });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors[0]?.message });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

// PUT /api/pets/:id
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const existing = await prisma.pet.findFirst({
            where: { id: req.params.id, ownerUserId: req.user!.userId }
        });
        if (!existing) {
            res.status(404).json({ error: 'Pet not found' });
            return;
        }

        const data = petSchema.partial().parse(req.body);
        const pet = await prisma.pet.update({
            where: { id: req.params.id },
            data: {
                ...data,
                dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
            }
        });
        res.json({ pet });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors[0]?.message });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE /api/pets/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const existing = await prisma.pet.findFirst({
            where: { id: req.params.id, ownerUserId: req.user!.userId }
        });
        if (!existing) {
            res.status(404).json({ error: 'Pet not found' });
            return;
        }
        await prisma.pet.delete({ where: { id: req.params.id } });
        res.json({ message: 'Pet deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/pets/:id/weight-log
router.post('/:id/weight-log', async (req: Request, res: Response): Promise<void> => {
    try {
        const { weight, notes } = req.body;
        const log = await prisma.weightLog.create({
            data: { petId: req.params.id, weight: parseFloat(weight), recordedAt: new Date(), notes }
        });
        res.status(201).json({ log });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/pet-clinic-links
router.post('/clinic-links', async (req: Request, res: Response): Promise<void> => {
    try {
        const { petId, clinicId, relationshipType } = req.body;
        const link = await prisma.petClinicLink.upsert({
            where: { petId_clinicId: { petId, clinicId } },
            update: { relationshipType: relationshipType || 'VISITED' },
            create: { petId, clinicId, relationshipType: relationshipType || 'VISITED' }
        });
        res.status(201).json({ link });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
