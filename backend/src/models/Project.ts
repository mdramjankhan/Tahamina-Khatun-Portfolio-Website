import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: false },
  description: { type: String, required: true },
  image: { type: String, required: true },
  link: { type: String, required: false },
  technologies: { type: [String], required: false },
}, { timestamps: true });

const Project = mongoose.model('Project', projectSchema);
export default Project;
