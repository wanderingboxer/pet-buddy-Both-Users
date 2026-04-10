import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

const clinicSchema = z.object({
    name: z.string().min(2),
    city: z.string().min(1),
    area: z.string().optional(),
    address: z.string().optional(),
    phone: z.string().min(6),
    is24x7: z.boolean().optional(),
    hasEmergency: z.boolean().optional(),
    description: z.string().optional(),
    services: z.array(z.string()).optional(),
    imageUrls: z.array(z.string()).optional(),
});

// GET /api/clinics — public list with filters
router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const { city, is24x7, hasEmergency, search } = req.query;
        const clinics = await prisma.clinic.findMany({
            where: {
                ...(city ? { city: { contains: city as string, mode: 'insensitive' } } : {}),
                ...(is24x7 === 'true' ? { is24x7: true } : {}),
                ...(hasEmergency === 'true' ? { hasEmergency: true } : {}),
                ...(search ? {
                    OR: [
                        { name: { contains: search as string, mode: 'insensitive' } },
                        { area: { contains: search as string, mode: 'insensitive' } },
                    ]
                } : {}),
            },
            orderBy: { rating: 'desc' }
        });
        res.json({ clinics });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/clinics/mine — vet's own clinic
router.get('/mine', requireAuth, async (req: Request, res: Response): Promise<void> => {
    try {
        const clinic = await prisma.clinic.findUnique({
            where: { ownerUserId: req.user!.userId },
            include: { staff: { include: { user: { select: { id: true, name: true, email: true, role: true } } } }, subscription: true }
        });
        res.json({ clinic });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/clinics/:id
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const clinic = await prisma.clinic.findUnique({
            where: { id: req.params.id },
            include: { staff: { include: { user: { select: { id: true, name: true } } } } }
        });
        if (!clinic) {
            res.status(404).json({ error: 'Clinic not found' });
            return;
        }
        res.json({ clinic });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/clinics/:id/stats — dashboard stats
router.get('/:id/stats', requireAuth, async (req: Request, res: Response): Promise<void> => {
    try {
        const clinicId = req.params.id;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const [todayAppts, totalPatients, dueReminders, monthAppts, lowStock] = await Promise.all([
            prisma.appointment.count({ where: { clinicId, datetime: { gte: today, lt: tomorrow } } }),
            prisma.petClinicLink.count({ where: { clinicId } }),
            prisma.reminder.count({ where: { clinicId, status: 'PENDING', dueAt: { lte: new Date() } } }),
            prisma.appointment.count({ where: { clinicId, datetime: { gte: new Date(today.getFullYear(), today.getMonth(), 1) } } }),
            prisma.inventoryItem.count({ where: { clinicId, quantity: { lte: prisma.inventoryItem.fields.reorderLevel } } }),
        ]);

        res.json({ todayAppts, totalPatients, dueReminders, monthAppts, lowStock });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/clinics — create clinic (vet_admin only)
router.post('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
    try {
        const existing = await prisma.clinic.findUnique({ where: { ownerUserId: req.user!.userId } });
        if (existing) {
            res.status(409).json({ error: 'You already have a clinic' });
            return;
        }

        const data = clinicSchema.parse(req.body);
        const clinic = await prisma.clinic.create({
            data: {
                ...data,
                ownerUserId: req.user!.userId,
                services: data.services || [],
                imageUrls: data.imageUrls || [],
            }
        });
        res.status(201).json({ clinic });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors[0]?.message });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

// PUT /api/clinics/:id — update clinic
router.put('/:id', requireAuth, async (req: Request, res: Response): Promise<void> => {
    try {
        const clinic = await prisma.clinic.findFirst({
            where: { id: req.params.id, ownerUserId: req.user!.userId }
        });
        if (!clinic) {
            res.status(404).json({ error: 'Clinic not found or not authorized' });
            return;
        }

        const data = clinicSchema.partial().parse(req.body);
        const updated = await prisma.clinic.update({ where: { id: req.params.id }, data });
        res.json({ clinic: updated });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors[0]?.message });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
