import mongoose from 'mongoose'

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    requirements: { type: String, required: true },
    location: { type: String, required: true },
    category: { type: String, required: true },
    jobType: {
      type: String,
      enum: ['Remote', 'Full-Time', 'Part-Time', 'Internship', 'Contract'],
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    }, // Reference to the employer (User)
    salaryRange: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
    },
    isClosed: { type: Boolean, default: false },
    applicants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true },
)

export default mongoose.model('Job', jobSchema)
