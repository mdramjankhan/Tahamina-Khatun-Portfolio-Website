import 'dotenv/config'; // Load env vars before any other imports
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

// FORCE load .env from the project root. 
// This fixes the "Unsigned upload" error by ensuring API_SECRET is found.
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
// Debug Env Loading
console.log("--- DEBUG: Environment Variables ---");
console.log("Current Directory:", process.cwd());
console.log("Cloud Name:", process.env.CLOUDINARY_CLOUD_NAME);
console.log("API Key:", process.env.CLOUDINARY_API_KEY ? "******" + process.env.CLOUDINARY_API_KEY.slice(-4) : "MISSING");
console.log("API Secret:", process.env.CLOUDINARY_API_SECRET ? "Present" : "MISSING");
console.log("------------------------------------");

import connectDB from './src/config/db';
import authRoutes from './src/routes/authRoutes';
import cmsRoutes from './src/routes/cmsRoutes';
import { portfolioData } from './data';
import User from './src/models/User';
import Profile from './src/models/Profile';
import Skill from './src/models/Skill';
import Experience from './src/models/Experience';
import Project from './src/models/Project';
import Certification from './src/models/Certification';
import morgan from 'morgan';

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
// INCREASE BODY PARSER LIMITS
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', cmsRoutes);

// Fallback for root
app.get('/', (req, res) => {
  res.send('Tahamina Khatun Portfolio API is running');
});

// Seed Data Endpoint (Dev only or Admin protected in real app)
// Keeping it simple for setup
app.post('/api/seed', async (req, res) => {
    try {
        // Clear existing
        await Profile.deleteMany({});
        await Skill.deleteMany({});
        await Experience.deleteMany({});
        await Project.deleteMany({});
        await Certification.deleteMany({});
        await User.deleteMany({});

        // Create Admin
        await User.create({
            name: 'Tahamina Khatun',
            email: 'khatunsima285@gmail.com',
            password: '#SimaKhatun@2003', 
            role: 'admin'
        });

        // Use the existing static data to populate DB
        
        // Profile
        await Profile.create({
            hero: portfolioData.hero,
            about: portfolioData.about,
            contact: portfolioData.contact
        });

        // Skills (Need to flatten the object from data.ts)
        const allSkills: any[] = [];
        portfolioData.skills.hr.forEach(s => allSkills.push({ name: s, category: 'hr' }));
        portfolioData.skills.finance.forEach(s => allSkills.push({ name: s, category: 'finance' }));
        portfolioData.skills.soft.forEach(s => allSkills.push({ name: s, category: 'soft' }));
        await Skill.insertMany(allSkills);

        // Experience
        if(Array.isArray(portfolioData.experience)){
             await Experience.insertMany(portfolioData.experience.map(({ id, ...rest }: any) => rest));
        }

        // Projects
        if(Array.isArray(portfolioData.projects)){
             await Project.insertMany(portfolioData.projects.map(({ id, ...rest }: any) => rest));
        }
        
        // Certifications
        if(Array.isArray(portfolioData.certifications)){
             await Certification.insertMany(portfolioData.certifications.map(({ id, ...rest }: any) => rest));
        }

        res.json({ message: 'Database Seeded Successfully' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Seeding failed' });
    }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
