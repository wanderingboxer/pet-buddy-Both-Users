import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

// GET /api/conversations — user's conversation threads
router.get('/conversations', async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;
        const role = req.user!.role;

        let conversations;
        if (role === 'PET_PARENT') {
            const pets = await prisma.pet.findMany({ where: { ownerUserId: userId }, select: { id: true } });
            const petIds = pets.map(p => p.id);
            conversations = await prisma.conversation.findMany({
                where: { petId: { in: petIds } },
                include: {
                    messages: { orderBy: { createdAt: 'desc' }, take: 1 },
                    _count: { select: { messages: true } },
                },
                orderBy: { createdAt: 'desc' }
            });
        } else {
            const clinic = await prisma.clinic.findUnique({ where: { ownerUserId: userId } });
            if (!clinic) {
                res.json({ conversations: [] });
                return;
            }
            conversations = await prisma.conversation.findMany({
                where: { clinicId: clinic.id },
                include: {
                    messages: { orderBy: { createdAt: 'desc' }, take: 1 },
                    _count: { select: { messages: true } },
                },
                orderBy: { createdAt: 'desc' }
            });
        }

        res.json({ conversations });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/conversations — start or get conversation
router.post('/conversations', async (req: Request, res: Response): Promise<void> => {
    try {
        const { petId, clinicId } = req.body;
        const conversation = await prisma.conversation.upsert({
            where: { petId_clinicId: { petId, clinicId } },
            update: {},
            create: { petId, clinicId },
            include: { messages: { orderBy: { createdAt: 'asc' } } }
        });
        res.json({ conversation });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/conversations/:id/messages
router.get('/conversations/:id/messages', async (req: Request, res: Response): Promise<void> => {
    try {
        const messages = await prisma.message.findMany({
            where: { conversationId: req.params.id },
            include: {
                sender: { select: { id: true, name: true, avatarUrl: true, role: true } }
            },
            orderBy: { createdAt: 'asc' }
        });

        // Mark messages as read
        await prisma.message.updateMany({
            where: { conversationId: req.params.id, receiverId: req.user!.userId, isRead: false },
            data: { isRead: true }
        });

        res.json({ messages });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/conversations/:id/messages — send a message
router.post('/conversations/:id/messages', async (req: Request, res: Response): Promise<void> => {
    try {
        const { text, receiverId, fileUrl } = req.body;
        const message = await prisma.message.create({
            data: {
                conversationId: req.params.id,
                senderId: req.user!.userId,
                receiverId,
                text,
                fileUrl,
            },
            include: {
                sender: { select: { id: true, name: true, avatarUrl: true, role: true } }
            }
        });
        res.status(201).json({ message });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
