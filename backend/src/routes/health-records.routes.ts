import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();
router.use(requireAuth);

// GET /api/health-records
router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const { petId, type } = req.query;
        const records = await prisma.healthRecord.findMany({
            where: {
                ...(petId ? { petId: petId as string } : {}),
                ...(type ? { type: type as any } : {}),
            },
            orderBy: { date: 'desc' }
        });
        res.json({ records });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/health-records — with file upload
router.post('/', upload.single('file'), async (req: Request, res: Response): Promise<void> => {
    try {
        const { petId, type, title, date, clinicId, clinicName, source } = req.body;
        const file = req.file as any;

        const record = await prisma.healthRecord.create({
            data: {
                petId,
                type: type || 'OTHER',
                title,
                date: new Date(date || Date.now()),
                fileUrl: file?.path || req.body.fileUrl || '',
                fileKey: file?.filename || undefined,
                clinicId: clinicId || undefined,
                clinicName: clinicName || undefined,
                source: source || 'UPLOAD',
                aiRiskFlags: [],
            }
        });
        res.status(201).json({ record });
    } catch (error) {
        console.error('Create health record error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE /api/health-records/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const record = await prisma.healthRecord.findUnique({ where: { id: req.params.id } });
        if (!record) {
            res.status(404).json({ error: 'Record not found' });
            return;
        }

        // Delete from Cloudinary if there is a key
        if (record.fileKey) {
            const { cloudinary } = await import('../middleware/upload.middleware');
            await cloudinary.uploader.destroy(record.fileKey).catch(() => {});
        }

        await prisma.healthRecord.delete({ where: { id: req.params.id } });
        res.json({ message: 'Record deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
