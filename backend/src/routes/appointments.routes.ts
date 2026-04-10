import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

const appointmentSchema = z.object({
    petId: z.string(),
    clinicId: z.string(),
    vetUserId: z.string().optional(),
    datetime: z.string(),
    reason: z.string().min(1),
    notes: z.string().optional(),
});

// GET /api/appointments
router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const { clinicId, petId, status, from, to } = req.query;
        const userId = req.user!.userId;
        const role = req.user!.role;

        let where: any = {};

        if (clinicId) {
            where.clinicId = clinicId;
        } else if (petId) {
            where.petId = petId;
        } else if (role === 'PET_PARENT') {
            // Get all appointments for this user's pets
            const pets = await prisma.pet.findMany({ where: { ownerUserId: userId }, select: { id: true } });
            where.petId = { in: pets.map(p => p.id) };
        } else {
            // Vet - get for their clinic
            const clinic = await prisma.clinic.findUnique({ where: { ownerUserId: userId } });
            if (clinic) where.clinicId = clinic.id;
        }

        if (status) where.status = status;
        if (from || to) {
            where.datetime = {};
            if (from) where.datetime.gte = new Date(from as string);
            if (to) where.datetime.lte = new Date(to as string);
        }

        const appointments = await prisma.appointment.findMany({
            where,
            include: {
                pet: { select: { id: true, name: true, species: true, breed: true, avatarUrl: true } },
                clinic: { select: { id: true, name: true, city: true, phone: true } },
            },
            orderBy: { datetime: 'asc' }
        });

        res.json({ appointments });
    } catch (error) {
        console.error('Get appointments error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/appointments
router.post('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const data = appointmentSchema.parse(req.body);
        const appointment = await prisma.appointment.create({
            data: {
                ...data,
                datetime: new Date(data.datetime),
            },
            include: {
                pet: { select: { id: true, name: true, species: true } },
                clinic: { select: { id: true, name: true, city: true } },
            }
        });
        res.status(201).json({ appointment });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors[0]?.message });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/appointments/:id
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const appointment = await prisma.appointment.findUnique({
            where: { id: req.params.id },
            include: {
                pet: true,
                clinic: true,
                consultation: { include: { prescriptions: true } }
            }
        });
        if (!appointment) {
            res.status(404).json({ error: 'Appointment not found' });
            return;
        }
        res.json({ appointment });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// PATCH /api/appointments/:id/status
router.patch('/:id/status', async (req: Request, res: Response): Promise<void> => {
    try {
        const { status, notes } = req.body;
        const appointment = await prisma.appointment.update({
            where: { id: req.params.id },
            data: { status, notes },
            include: {
                pet: { select: { id: true, name: true } },
                clinic: { select: { id: true, name: true } }
            }
        });
        res.json({ appointment });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE /api/appointments/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        await prisma.appointment.delete({ where: { id: req.params.id } });
        res.json({ message: 'Appointment cancelled' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
