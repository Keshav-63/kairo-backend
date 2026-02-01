import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import MongoStore from 'connect-mongo';
import session from 'express-session';
import passport from 'passport';
import connectDB from './src/config/db.js';
import { notFound, errorHandler } from './src/api/middleware/errorMiddleware.js';

// Import routes
import authRoutes from './src/api/routes/authRoutes.js';
import userRoutes from './src/api/routes/userRoutes.js';
import deviceRoutes from './src/api/routes/deviceRoutes.js';
import dataRoutes from './src/api/routes/dataRoutes.js';
import driveRoutes from './src/api/routes/driveRoutes.js';
import calendarRoutes from './src/api/routes/calendarRoutes.js';

// Load environment variables
dotenv.config();

// Initialize Passport config
import './src/config/passport.js';

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI,
    collectionName: 'sessions'
  }),
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7*24 hours
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/device', deviceRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/drive', driveRoutes);
app.use('/api/calendar', calendarRoutes);

app.get('/', (req, res) => {
  res.send('Kairo Backend API is running...');
});

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`));