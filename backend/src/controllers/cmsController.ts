import type { NextFunction, Request, Response } from 'express';
import { Readable } from 'stream';
import Profile from '../models/Profile';
import Skill from '../models/Skill';
import Experience from '../models/Experience';
import Project from '../models/Project';
import Certification from '../models/Certification';
import cloudinary from '../config/cloudinary';

// --- Profile ---
export const getProfile = async (req: Request, res: Response) => {
  const profile = await Profile.findOne();
  res.json(profile || {});
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    let profile = await Profile.findOne();
    if (profile) {
      if (req.body.hero) Object.assign(profile.hero, req.body.hero);
      if (req.body.contact) Object.assign(profile.contact, req.body.contact);
      
      if (req.body.about) {
          const { education, ...restAbout } = req.body.about;
          Object.assign(profile.about, restAbout);
          if (education) {
               Object.assign(profile.about.education, education);
          }
      }
      
      const updatedProfile = await profile.save();
      res.json(updatedProfile);
    } else {
      // Create new if doesn't exist (First run)
      const newProfile = await Profile.create(req.body);
      res.status(201).json(newProfile);
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// --- Skills ---
export const getSkills = async (req: Request, res: Response) => {
  const skills = await Skill.find();
  
  // Transform to { hr: [], finance: [], soft: [] } for frontend compatibility if needed
  // or return raw array and let frontend handle it. Let's return raw for CRUD flexibility.
  res.json(skills);
};

export const createSkill = async (req: Request, res: Response) => {
  const skill = await Skill.create(req.body);
  res.status(201).json(skill);
};

export const updateSkill = async (req: Request, res: Response) => {
  const skill = await Skill.findById(req.params.id);
  if (skill) {
    skill.name = req.body.name || skill.name;
    skill.category = req.body.category || skill.category;
    const updatedSkill = await skill.save();
    res.json(updatedSkill);
  } else {
    res.status(404).json({ message: 'Skill not found' });
  }
};

export const deleteSkill = async (req: Request, res: Response) => {
  const skill = await Skill.findById(req.params.id);
  if(skill) {
      await skill.deleteOne();
      res.json({ message: 'Skill removed' });
  } else {
      res.status(404).json({ message: 'Skill not found' });
  }
};

// --- Experience ---
export const getExperience = async (req: Request, res: Response) => {
  const experience = await Experience.find().sort({ createdAt: -1 }); // Sort by newest
  res.json(experience);
};

export const createExperience = async (req: Request, res: Response) => {
  const experience = await Experience.create(req.body);
  res.status(201).json(experience);
};

export const updateExperience = async (req: Request, res: Response) => {
  const experience = await Experience.findById(req.params.id);
  if (experience) {
    experience.company = req.body.company || experience.company;
    experience.role = req.body.role || experience.role;
    experience.duration = req.body.duration || experience.duration;
    experience.description = req.body.description || experience.description;
    const updatedExperience = await experience.save();
    res.json(updatedExperience);
  } else {
    res.status(404).json({ message: 'Experience not found' });
  }
};

export const deleteExperience = async (req: Request, res: Response) => {
  const exp = await Experience.findById(req.params.id);
    if(exp) {
      await exp.deleteOne();
      res.json({ message: 'Experience removed' });
    } else {
        res.status(404).json({ message: 'Experience not found' });
    }
}


// --- Projects ---
export const getProjects = async (req: Request, res: Response) => {
  const projects = await Project.find();
  res.json(projects);
};

export const createProject = async (req: Request, res: Response) => {
  const projectData = req.body;
  
  // If image upload, handle it
  // Note: Middleware usually handles upload before this controller
  // Since we are using memory storage, file is in req.file.buffer
  // But for simple CRUD, let's assume image URL is sent OR we handle stream upload.
  
  // Simplified for now: Assume frontend sends image URL or separate upload endpoint is used.
  
  const project = await Project.create(projectData);
  res.status(201).json(project);
};

export const updateProject = async (req: Request, res: Response) => {
  const project = await Project.findById(req.params.id);
  if (project) {
    project.title = req.body.title || project.title;
    project.description = req.body.description || project.description;
    project.image = req.body.image || project.image;
    project.link = req.body.link || project.link;
    project.technologies = req.body.technologies || project.technologies;
    const updatedProject = await project.save();
    res.json(updatedProject);
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
};

export const deleteProject = async (req: Request, res: Response) => {
    const project = await Project.findById(req.params.id);
    if(project) {
        await project.deleteOne();
        res.json({ message: 'Project removed' });
    } else {
        res.status(404).json({ message: 'Project not found' });
    }
}


// --- Certifications ---
export const getCertifications = async (req: Request, res: Response) => {
  const certs = await Certification.find();
  res.json(certs);
};

export const createCertification = async (req: Request, res: Response) => {
    const cert = await Certification.create(req.body);
    res.status(201).json(cert);
}

export const updateCertification = async (req: Request, res: Response) => {
  const certification = await Certification.findById(req.params.id);
  if (certification) {
    certification.name = req.body.name || certification.name;
    certification.issuer = req.body.issuer || certification.issuer;
    certification.date = req.body.date || certification.date;
    certification.link = req.body.link || certification.link;
    const updatedCertification = await certification.save();
    res.json(updatedCertification);
  } else {
    res.status(404).json({ message: 'Certification not found' });
  }
};

export const deleteCertification = async (req: Request, res: Response) => {
    const cert = await Certification.findById(req.params.id);
    if(cert) {
        await cert.deleteOne();
        res.json({ message: 'Certification removed' });
    } else {
        res.status(404).json({ message: 'Certification not found' });
    }
}


// --- Aggregated Data (for Frontend Home Page) ---
export const getPortfolioData = async (req: Request, res: Response) => {
    try {
        const profile = await Profile.findOne().lean();
        const skillsRaw = await Skill.find().lean();
        const experience = await Experience.find().sort({ createdAt: -1 }).lean();
        const projects = await Project.find().lean();
        const certifications = await Certification.find().lean();

        // Transform skills array to categorized object
        const skills = {
            hr: skillsRaw.filter(s => s.category === 'hr').map(s => s.name),
            finance: skillsRaw.filter(s => s.category === 'finance').map(s => s.name),
            soft: skillsRaw.filter(s => s.category === 'soft').map(s => s.name),
        };

        // Construct the full object
        const data = {
            hero: profile?.hero || {},
            about: profile?.about || {},
            contact: profile?.contact || {},
            skills,
            experience: experience.map(e => ({...e, id: e._id})),
            projects: projects.map(p => ({...p, id: p._id})),
            certifications: certifications.map(c => ({...c, id: c._id})),
        };

        res.json(data);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
}

// --- File Upload Helper (Images & PDF) ---
export const uploadImage = async (req: any, res: Response) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
  
    try {
        const isPdf = req.file.mimetype === 'application/pdf';

        const uploadOptions: any = {
            folder: 'portfolio',
            resource_type: 'auto', // Let Cloudinary decide (usually 'image' for PDF, which is best for viewing)
        };

        if (isPdf) {
            // Force 'raw' for PDFs to ensure they are stored exactly as uploaded without any image processing
            // This prevents corruption and "Failed to load PDF" errors
            uploadOptions.resource_type = 'raw'; 
            
            // For raw files, the extension must be part of the public_id to appear in the URL
            const filename = req.file.originalname.replace(/\.[^/.]+$/, "").replace(/[^a-z0-9]/gi, '_').toLowerCase();
            uploadOptions.public_id = `${filename}_${Date.now()}.pdf`;
        }

        // Use upload_stream for reliable binary upload (fixes PDF corruption issues with Data URIs)
        const streamUpload = (buffer: Buffer) => {
            return new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    uploadOptions,
                    (error, result) => {
                        if (result) {
                            resolve(result);
                        } else {
                            reject(error);
                        }
                    }
                );
                stream.end(buffer);
            });
        };

        const result: any = await streamUpload(req.file.buffer);
    
        res.json({ url: result.secure_url });
    } catch (error) {
        console.error(error);
        res.status(500).json({message: 'File upload failed'});
    }
};
