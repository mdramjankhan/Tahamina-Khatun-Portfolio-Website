import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema({
  hero: {
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    description: { type: String, required: true },
    cta: { type: String, default: "View Resume" },
    resumeLink: { type: String },
  },
  about: {
    title: { type: String, required: true },
    description: { type: String, required: true },
    education: {
        degree: { type: String, required: true },
        major: { type: String, required: true },
        institution: { type: String, required: true },
        year: { type: String, required: true },
        gpa: { type: String, required: true }
    },
    image: { type: String }
  },
  contact: {
    email: { type: String, required: true },
    phone: { type: String },
    linkedin: { type: String },
    location: { type: String }
  }
}, { timestamps: true });

const Profile = mongoose.model('Profile', profileSchema);
export default Profile;
