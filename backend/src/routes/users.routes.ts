import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();
router.use(requireAuth);

const updateSchema = z.object({
    name: z.string().min(2).optional(),
    city: z.string().optional(),
    phone: z.string().optional(),
    fcmToken: z.string().optional(),
});

// GET /api/users/me
router.get('/me', async (req: Request, res: Response): Promise<void> => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user!.userId },
            select: { id: true, name: true, email: true, role: true, avatarUrl: true, city: true, phone: true, createdAt: true }
        });
        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        res.json({ user });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// PATCH /api/users/me
router.patch('/me', upload.single('avatar'), async (req: Request, res: Response): Promise<void> => {
    try {
        const data = updateSchema.parse(req.body);
        const file = req.file as any;

        const user = await prisma.user.update({
            where: { id: req.user!.userId },
            data: {
                ...data,
                ...(file ? { avatarUrl: file.path } : {}),
            },
            select: { id: true, name: true, email: true, role: true, avatarUrl: true, city: true, phone: true, createdAt: true }
        });

        res.json({ user });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors[0]?.message });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
