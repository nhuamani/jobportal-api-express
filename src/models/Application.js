import mongoose from 'mongoose'

const applicantionSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resume: { type: String, required: true }, // can store uploaded version of link
    status: {
      type: String,
      enum: ['Applied', 'In Review', 'Rejected', 'Accepted'],
      default: 'Applied',
    },
    coverLetter: String,
  },
  { timestamps: true },
)

export default mongoose.model('Application', applicantionSchema)
