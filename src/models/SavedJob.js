import mongoose from 'mongoose'

const savedJobSchema = new mongoose.Schema(
  {
    jobseeker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
  },
  { timestamps: true },
)

// 🔥 índice aquí
savedJobSchema.index({ job: 1, jobseeker: 1 }, { unique: true })

export default mongoose.model('SavedJob', savedJobSchema)
