import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, minlength: 8 },
    role: {
      type: String,
      enum: ['jobseeker', 'employer'],
      default: 'jobseeker',
    },
    avatar: { type: String, default: '' },
    resume: String,

    // Employer fields
    companyName: String,
    companyDescription: { type: String, default: '' },
    companyLogo: { type: String, default: '' },
  },
  { timestamps: true, versionKey: false },
)

// 🔐 Hash password before save (Mongoose 6+ compatible)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return

  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

// 🔑 Compare entered password with stored hash
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password)
}

export default mongoose.models.User || mongoose.model('User', userSchema)
