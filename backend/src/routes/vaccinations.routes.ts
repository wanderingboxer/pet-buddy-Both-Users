import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();
router.use(requireAuth);

const vaccinationSchema = z.object({
    petId: z.string(),
    vaccineName: z.string().min(1),
    batchNo: z.string().optional(),
    dateGiven: z.string(),
    nextDueDate: z.string().optional(),
    administeredBy: z.string().optional(),
    clinicId: z.string().optional(),
});

// GET /api/vaccinations
router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const { petId } = req.query;
        const vaccinations = await prisma.vaccination.findMany({
            where: petId ? { petId: petId as string } : {},
            orderBy: { dateGiven: 'desc' }
        });
        res.json({ vaccinations });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/vaccinations — with optional certificate upload
router.post('/', upload.single('certificate'), async (req: Request, res: Response): Promise<void> => {
    try {
        const data = vaccinationSchema.parse(req.body);
        const file = req.file as any;

        const vaccination = await prisma.vaccination.create({
            data: {
                ...data,
                dateGiven: new Date(data.dateGiven),
                nextDueDate: data.nextDueDate ? new Date(data.nextDueDate) : undefined,
                certificateUrl: file?.path || undefined,
            }
        });

        // Auto-create a reminder for next due date if provided
        if (data.nextDueDate) {
            const pet = await prisma.pet.findUnique({ where: { id: data.petId } });
            if (pet) {
                await prisma.reminder.create({
                    data: {
                        petId: data.petId,
                        clinicId: data.clinicId || undefined,
                        title: `${data.vaccineName} booster due`,
                        type: 'VACCINE',
                        dueAt: new Date(data.nextDueDate),
                        createdByUserId: req.user!.userId,
                        isRecurring: false,
                    }
                });
            }
        }

        res.status(201).json({ vaccination });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors[0]?.message });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE /api/vaccinations/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        await prisma.vaccination.delete({ where: { id: req.params.id } });
        res.json({ message: 'Vaccination record deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
