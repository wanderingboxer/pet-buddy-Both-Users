import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';
import crypto from 'crypto';

const router = Router();
router.use(requireAuth);

// GET /api/payments
router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const { clinicId } = req.query;
        const payments = await prisma.payment.findMany({
            where: clinicId ? { clinicId: clinicId as string } : {},
            orderBy: { createdAt: 'desc' }
        });
        res.json({ payments });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/payments/create-order — create Razorpay order
router.post('/create-order', async (req: Request, res: Response): Promise<void> => {
    try {
        const { amount, currency = 'INR', description, type, clinicId, petParentId } = req.body;

        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            // Demo mode - return mock order
            const mockOrderId = `order_demo_${Date.now()}`;
            const payment = await prisma.payment.create({
                data: {
                    clinicId,
                    petParentId,
                    amount: amount / 100,
                    currency,
                    description,
                    type: type || 'CONSULTATION',
                    status: 'PENDING',
                    razorpayOrderId: mockOrderId,
                }
            });
            res.json({
                orderId: mockOrderId,
                amount,
                currency,
                key: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo',
                paymentId: payment.id,
                demo: true,
            });
            return;
        }

        const Razorpay = (await import('razorpay')).default;
        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID!,
            key_secret: process.env.RAZORPAY_KEY_SECRET!,
        });

        const order = await razorpay.orders.create({
            amount: amount, // amount in paise
            currency,
            receipt: `pb_${Date.now()}`,
        });

        const payment = await prisma.payment.create({
            data: {
                clinicId,
                petParentId,
                amount: amount / 100,
                currency,
                description,
                type: type || 'CONSULTATION',
                status: 'PENDING',
                razorpayOrderId: order.id,
            }
        });

        res.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            key: process.env.RAZORPAY_KEY_ID,
            paymentId: payment.id,
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/payments/verify — verify Razorpay payment
router.post('/verify', async (req: Request, res: Response): Promise<void> => {
    try {
        const { razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentId } = req.body;

        if (process.env.RAZORPAY_KEY_SECRET) {
            const expectedSignature = crypto
                .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
                .update(`${razorpayOrderId}|${razorpayPaymentId}`)
                .digest('hex');

            if (expectedSignature !== razorpaySignature) {
                res.status(400).json({ error: 'Invalid payment signature' });
                return;
            }
        }

        const payment = await prisma.payment.update({
            where: { id: paymentId },
            data: { status: 'SUCCESS', razorpayPaymentId }
        });

        res.json({ payment, success: true });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
