import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

const consultationSchema = z.object({
    appointmentId: z.string(),
    petId: z.string(),
    clinicId: z.string(),
    date: z.string().optional(),
    chiefComplaint: z.string().min(1),
    clinicalNotes: z.string(),
    diagnosis: z.string().min(1),
    treatmentPlan: z.string(),
    followUpDate: z.string().optional(),
    prescriptions: z.array(z.object({
        medicationName: z.string(),
        dosage: z.string(),
        frequency: z.string(),
        duration: z.string(),
        instructions: z.string().optional(),
    })).optional(),
});

// GET /api/consultations
router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const { clinicId, petId } = req.query;
        const consultations = await prisma.consultation.findMany({
            where: {
                ...(clinicId ? { clinicId: clinicId as string } : {}),
                ...(petId ? { petId: petId as string } : {}),
            },
            include: {
                pet: { select: { id: true, name: true, species: true, avatarUrl: true } },
                prescriptions: true,
                appointment: { select: { id: true, reason: true, datetime: true } }
            },
            orderBy: { date: 'desc' }
        });
        res.json({ consultations });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/consultations/:id
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const consultation = await prisma.consultation.findUnique({
            where: { id: req.params.id },
            include: {
                pet: true,
                prescriptions: true,
                appointment: true,
                clinic: { select: { id: true, name: true, phone: true } }
            }
        });
        if (!consultation) {
            res.status(404).json({ error: 'Consultation not found' });
            return;
        }
        res.json({ consultation });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/consultations
router.post('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const data = consultationSchema.parse(req.body);
        const { prescriptions, ...consultationData } = data;

        const consultation = await prisma.consultation.create({
            data: {
                ...consultationData,
                vetUserId: req.user!.userId,
                date: data.date ? new Date(data.date) : new Date(),
                followUpDate: data.followUpDate ? new Date(data.followUpDate) : undefined,
                prescriptions: prescriptions
                    ? { create: prescriptions }
                    : undefined,
            },
            include: { prescriptions: true, pet: true }
        });

        // Mark appointment as completed
        await prisma.appointment.update({
            where: { id: data.appointmentId },
            data: { status: 'COMPLETED' }
        });

        // Auto-create medications from prescriptions
        if (prescriptions && prescriptions.length > 0) {
            for (const rx of prescriptions) {
                await prisma.medication.create({
                    data: {
                        petId: data.petId,
                        clinicId: data.clinicId,
                        name: rx.medicationName,
                        dosage: rx.dosage,
                        frequency: rx.frequency,
                        startDate: new Date(),
                        instructions: rx.instructions,
                        isActive: true,
                    }
                }).catch(() => {}); // Non-critical
            }
        }

        // Create follow-up reminder if date set
        if (data.followUpDate) {
            await prisma.reminder.create({
                data: {
                    petId: data.petId,
                    clinicId: data.clinicId,
                    title: 'Follow-up appointment',
                    type: 'CHECKUP',
                    dueAt: new Date(data.followUpDate),
                    createdByUserId: req.user!.userId,
                }
            }).catch(() => {});
        }

        res.status(201).json({ consultation });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors[0]?.message });
            return;
        }
        console.error('Consultation create error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// PATCH /api/consultations/:id
router.patch('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const consultation = await prisma.consultation.update({
            where: { id: req.params.id },
            data: {
                ...req.body,
                followUpDate: req.body.followUpDate ? new Date(req.body.followUpDate) : undefined,
            },
            include: { prescriptions: true }
        });
        res.json({ consultation });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/consultations/:id/prescription — add prescription item
router.post('/:id/prescription', async (req: Request, res: Response): Promise<void> => {
    try {
        const prescription = await prisma.prescription.create({
            data: { consultationId: req.params.id, ...req.body }
        });
        res.status(201).json({ prescription });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
