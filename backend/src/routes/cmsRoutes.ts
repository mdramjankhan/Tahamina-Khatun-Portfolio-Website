import express from 'express';
import { 
    getProfile, updateProfile,
    getSkills, createSkill, deleteSkill, updateSkill,
    getExperience, createExperience, deleteExperience, updateExperience,
    getProjects, createProject, deleteProject, updateProject,
    getCertifications, createCertification, deleteCertification, updateCertification,
    getPortfolioData,
    uploadImage
} from '../controllers/cmsController';
import { protect } from '../middleware/authMiddleware';
import upload from '../middleware/upload';

const router = express.Router();

// Public Aggregated Data (The main endpoint for the frontend)
router.get('/portfolio', getPortfolioData);

// Protected CMS Routes
// Profile
router.get('/profile', getProfile);
router.put('/profile', protect, updateProfile);

// Skills
router.get('/skills', getSkills);
router.post('/skills', protect, createSkill);
router.put('/skills/:id', protect, updateSkill);
router.delete('/skills/:id', protect, deleteSkill);

// Experience
router.get('/experience', getExperience);
router.post('/experience', protect, createExperience);
router.put('/experience/:id', protect, updateExperience);
router.delete('/experience/:id', protect, deleteExperience);

// Projects
router.get('/projects', getProjects);
router.post('/projects', protect, createProject);
router.put('/projects/:id', protect, updateProject);
router.delete('/projects/:id', protect, deleteProject);

// Certifications
router.get('/certifications', getCertifications);
router.post('/certifications', protect, createCertification);
router.put('/certifications/:id', protect, updateCertification);
router.delete('/certifications/:id', protect, deleteCertification);

// Uploads
router.post('/upload', protect, upload.single('image'), uploadImage);


export default router;
