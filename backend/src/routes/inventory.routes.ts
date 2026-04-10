import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

const itemSchema = z.object({
    clinicId: z.string(),
    name: z.string().min(1),
    barcode: z.string().optional(),
    sku: z.string().optional(),
    category: z.string().default('General'),
    quantity: z.number().int().min(0).default(0),
    unit: z.string().default('units'),
    reorderLevel: z.number().int().default(10),
    costPrice: z.number().optional(),
    sellingPrice: z.number().optional(),
    expiryDate: z.string().optional(),
    supplier: z.string().optional(),
});

// GET /api/inventory
router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const { clinicId, category, lowStock } = req.query;
        const items = await prisma.inventoryItem.findMany({
            where: {
                ...(clinicId ? { clinicId: clinicId as string } : {}),
                ...(category ? { category: category as string } : {}),
                ...(lowStock === 'true' ? { quantity: { lte: 10 } } : {}),
            },
            orderBy: { name: 'asc' }
        });

        // Compute low stock flags
        const itemsWithAlerts = items.map(item => ({
            ...item,
            isLowStock: item.quantity <= item.reorderLevel,
        }));

        res.json({ items: itemsWithAlerts });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/inventory/alerts — items at or below reorder level
router.get('/alerts', async (req: Request, res: Response): Promise<void> => {
    try {
        const { clinicId } = req.query;
        const items = await prisma.inventoryItem.findMany({
            where: { clinicId: clinicId as string }
        });
        const lowStock = items.filter(item => item.quantity <= item.reorderLevel);
        res.json({ lowStockCount: lowStock.length, items: lowStock });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/inventory/scan — look up by barcode
router.post('/scan', async (req: Request, res: Response): Promise<void> => {
    try {
        const { barcode, clinicId } = req.body;
        const item = await prisma.inventoryItem.findFirst({
            where: { barcode, clinicId }
        });

        if (item) {
            res.json({ found: true, item });
        } else {
            res.json({ found: false, barcode });
        }
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/inventory
router.post('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const data = itemSchema.parse(req.body);
        const item = await prisma.inventoryItem.create({
            data: {
                ...data,
                expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
            }
        });
        res.status(201).json({ item });
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors[0]?.message });
            return;
        }
        if (error.code === 'P2002') {
            res.status(409).json({ error: 'An item with this barcode already exists' });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
});

// PATCH /api/inventory/:id
router.patch('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const updates = { ...req.body };
        if (updates.expiryDate) updates.expiryDate = new Date(updates.expiryDate);
        const item = await prisma.inventoryItem.update({
            where: { id: req.params.id },
            data: updates
        });
        res.json({ item });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/inventory/:id/movement — stock in/out/adjustment
router.post('/:id/movement', async (req: Request, res: Response): Promise<void> => {
    try {
        const { type, quantity, reason } = req.body;
        const item = await prisma.inventoryItem.findUnique({ where: { id: req.params.id } });
        if (!item) {
            res.status(404).json({ error: 'Item not found' });
            return;
        }

        let newQty = item.quantity;
        if (type === 'IN') newQty += parseInt(quantity);
        else if (type === 'OUT') newQty = Math.max(0, newQty - parseInt(quantity));
        else newQty = parseInt(quantity);

        const [movement, updatedItem] = await prisma.$transaction([
            prisma.inventoryMovement.create({
                data: { itemId: req.params.id, type, quantity: parseInt(quantity), reason }
            }),
            prisma.inventoryItem.update({
                where: { id: req.params.id },
                data: { quantity: newQty }
            })
        ]);

        res.json({ movement, item: updatedItem });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE /api/inventory/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        await prisma.inventoryItem.delete({ where: { id: req.params.id } });
        res.json({ message: 'Item deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
