import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';

// Routes
import authRoutes from './routes/auth.routes';
import usersRoutes from './routes/users.routes';
import petsRoutes from './routes/pets.routes';
import clinicsRoutes from './routes/clinics.routes';
import appointmentsRoutes from './routes/appointments.routes';
import healthRecordsRoutes from './routes/health-records.routes';
import vaccinationsRoutes from './routes/vaccinations.routes';
import medicationsRoutes from './routes/medications.routes';
import remindersRoutes from './routes/reminders.routes';
import consultationsRoutes from './routes/consultations.routes';
import inventoryRoutes from './routes/inventory.routes';
import paymentsRoutes from './routes/payments.routes';
import messagesRoutes from './routes/messages.routes';
import communityRoutes from './routes/community.routes';
import aiRoutes from './routes/ai.routes';

const app = express();
const httpServer = createServer(app);

// Socket.IO setup
const io = new Server(httpServer, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        credentials: true,
    },
});

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
        directives: {
            ...helmet.contentSecurityPolicy.getDefaultDirectives(),
            'style-src': ["'self'", 'https://fonts.googleapis.com'],
            'font-src': ["'self'", 'https://fonts.gstatic.com'],
            'img-src': ["'self'", 'data:', 'blob:', 'https:'],
        },
    },
}));
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
}));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
});
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { error: 'Too many auth attempts, please try again later.' },
});
app.use(limiter);

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/pets', petsRoutes);
app.use('/api/clinics', clinicsRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/health-records', healthRecordsRoutes);
app.use('/api/vaccinations', vaccinationsRoutes);
app.use('/api/medications', medicationsRoutes);
app.use('/api/reminders', remindersRoutes);
app.use('/api/consultations', consultationsRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/ai', aiRoutes);

// Health check
app.get('/api/health', (_, res) => {
    res.json({ status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() });
});

// ─── Socket.IO Events ─────────────────────────────────────────────────────────
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('join', (userId: string) => {
        socket.join(`user:${userId}`);
    });

    socket.on('join:clinic', (clinicId: string) => {
        socket.join(`clinic:${clinicId}`);
    });

    socket.on('message:send', async (data: { conversationId: string; senderId: string; receiverId: string; text: string }) => {
        // Emit to recipient in real-time
        io.to(`user:${data.receiverId}`).emit('message:new', data);
    });

    socket.on('appointment:update', (data: { appointmentId: string; status: string; petOwnerId: string }) => {
        io.to(`user:${data.petOwnerId}`).emit('appointment:status_changed', data);
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

// Export io for use in routes
export { io };

// ─── Serve React Frontend in Production ──────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
    const frontendDist = path.join(__dirname, '../../dist');
    app.use(express.static(frontendDist));
    // All non-API routes → React app (client-side routing)
    app.get('*', (req, res) => {
        if (!req.path.startsWith('/api') && !req.path.startsWith('/socket.io')) {
            res.sendFile(path.join(frontendDist, 'index.html'));
        }
    });
}

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
    console.log(`\n🚀 Pet Buddy backend running on http://localhost:${PORT}`);
    console.log(`📊 API Health: http://localhost:${PORT}/api/health\n`);
});

export default app;
