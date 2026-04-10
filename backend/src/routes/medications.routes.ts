import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

const medicationSchema = z.object({
    petId: z.string(),
    name: z.string().min(1),
    dosage: z.string(),
    frequency: z.string(),
    startDate: z.string(),
    endDate: z.string().optional(),
    instructions: z.string().optional(),
    clinicId: z.string().optional(),
});

// GET /api/medications
router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const { petId, active } = req.query;
        const medications = await prisma.medication.findMany({
            where: {
                ...(petId ? { petId: petId as string } : {}),
                ...(active === 'true' ? { isActive: true } : {}),
            },
            orderBy: { startDate: 'desc' }
        });
        res.json({ medications });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/medications
router.post('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const data = medicationSchema.parse(req.body);
        const medication = await prisma.medication.create({
            data: {
                ...data,
                startDate: new Date(data.startDate),
                endDate: data.endDate ? new Date(data.endDate) : undefined,
            }
        });
        res.status(201).json({ medication });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors[0]?.message });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

// PATCH /api/medications/:id
router.patch('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const updates = req.body;
        if (updates.endDate) updates.endDate = new Date(updates.endDate);
        const medication = await prisma.medication.update({
            where: { id: req.params.id },
            data: updates
        });
        res.json({ medication });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE /api/medications/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        await prisma.medication.delete({ where: { id: req.params.id } });
        res.json({ message: 'Medication deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
