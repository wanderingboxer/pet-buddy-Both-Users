import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

const reminderSchema = z.object({
    petId: z.string(),
    clinicId: z.string().optional(),
    title: z.string().min(1),
    type: z.enum(['VACCINE', 'DEWORMING', 'CHECKUP', 'MEDICATION', 'GROOMING', 'OTHER']),
    dueAt: z.string(),
    notes: z.string().optional(),
    isRecurring: z.boolean().optional(),
    frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']).optional(),
});

// GET /api/reminders
router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const { petId, clinicId, status } = req.query;
        const userId = req.user!.userId;

        let where: any = {};

        if (clinicId) {
            where.clinicId = clinicId;
        } else if (petId) {
            where.petId = petId;
        } else {
            const pets = await prisma.pet.findMany({ where: { ownerUserId: userId }, select: { id: true } });
            where.petId = { in: pets.map(p => p.id) };
        }

        if (status) where.status = status;

        const reminders = await prisma.reminder.findMany({
            where,
            include: { pet: { select: { id: true, name: true, species: true, avatarUrl: true } } },
            orderBy: { dueAt: 'asc' }
        });

        res.json({ reminders });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/reminders
router.post('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const data = reminderSchema.parse(req.body);
        const reminder = await prisma.reminder.create({
            data: {
                ...data,
                dueAt: new Date(data.dueAt),
                createdByUserId: req.user!.userId,
            },
            include: { pet: { select: { id: true, name: true, species: true } } }
        });
        res.status(201).json({ reminder });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors[0]?.message });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

// PATCH /api/reminders/:id/status
router.patch('/:id/status', async (req: Request, res: Response): Promise<void> => {
    try {
        const { status } = req.body;
        const reminder = await prisma.reminder.update({
            where: { id: req.params.id },
            data: { status }
        });
        res.json({ reminder });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE /api/reminders/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        await prisma.reminder.delete({ where: { id: req.params.id } });
        res.json({ message: 'Reminder deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
