import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

const postSchema = z.object({
    city: z.string().min(1),
    title: z.string().min(1),
    body: z.string().min(1),
    tags: z.array(z.string()).optional(),
    imageUrl: z.string().optional(),
});

// GET /api/community/posts
router.get('/posts', async (req: Request, res: Response): Promise<void> => {
    try {
        const { city, tag } = req.query;
        const posts = await prisma.communityPost.findMany({
            where: {
                ...(city ? { city: { contains: city as string, mode: 'insensitive' } } : {}),
                ...(tag ? { tags: { has: tag as string } } : {}),
            },
            include: {
                author: { select: { id: true, name: true, avatarUrl: true, city: true } },
                _count: { select: { comments: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json({ posts });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/community/posts
router.post('/posts', requireAuth, async (req: Request, res: Response): Promise<void> => {
    try {
        const data = postSchema.parse(req.body);
        const post = await prisma.communityPost.create({
            data: {
                ...data,
                authorUserId: req.user!.userId,
                tags: data.tags || [],
            },
            include: { author: { select: { id: true, name: true, avatarUrl: true } } }
        });
        res.status(201).json({ post });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors[0]?.message });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/community/posts/:id/like
router.post('/posts/:id/like', requireAuth, async (req: Request, res: Response): Promise<void> => {
    try {
        const post = await prisma.communityPost.update({
            where: { id: req.params.id },
            data: { likes: { increment: 1 } }
        });
        res.json({ likes: post.likes });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/community/posts/:id/comments
router.get('/posts/:id/comments', async (req: Request, res: Response): Promise<void> => {
    try {
        const comments = await prisma.communityComment.findMany({
            where: { postId: req.params.id },
            include: { author: { select: { id: true, name: true, avatarUrl: true } } },
            orderBy: { createdAt: 'asc' }
        });
        res.json({ comments });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/community/posts/:id/comments
router.post('/posts/:id/comments', requireAuth, async (req: Request, res: Response): Promise<void> => {
    try {
        const { body } = req.body;
        const comment = await prisma.communityComment.create({
            data: { postId: req.params.id, authorUserId: req.user!.userId, body },
            include: { author: { select: { id: true, name: true, avatarUrl: true } } }
        });
        res.status(201).json({ comment });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
