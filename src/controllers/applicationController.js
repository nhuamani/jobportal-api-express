import Application from '../models/Application.js';
import Job from '../models/Job.js';

// Apply to a job
export const applyToJob = async (req, res) => {
  try {
    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({ message: 'Only job seekers can apply' })
    }

    const jobId = req.params.jobId

    const existing = await Application.findOne({
      job: jobId,
      applicant: req.user._id
    })

    if (existing) {
      return res.status(400).json({ message: 'Already applied to this job' })
    }

    if (!req.user.resume) {
      return res.status(400).json({
        message: 'You must upload a resume before applying'
      })
    }

    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      resume: req.user.resume, // assuming resume is stored in user profile
    })

    return res.status(201).json(application)

  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

// Get logged in user's applications
export const getMyApplications = async (req, res) => {
  try {

    const apps = await Application.find({ applicant: req.user._id })
      .populate({
        path: 'job',
        select: 'title location jobType company',
        populate: {
          path: 'company',
          select: 'name companyLogo'
        }
      })
      .sort({ createdAt: -1 })
      .lean() // evita overhead de Mongoose

    if (!apps.length) {
      return res.status(200).json({ message: 'No applications found', data: [] })
    }

    return res.status(200).json(apps)

  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

// Get all applicants for a job (Employer can see all applicants for a job)
export const getApplicantsForJob = async (req, res) => {
  try {
    const jobId = req.params.jobId

    const job = await Job.findById(jobId)

    if (!job) {
      return res.status(404).json({ message: 'Job not found' })
    }

    if (job.company.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Not authorized to view applicants'
      })
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('job', 'title location category jobType')
      .populate('applicant', 'name email avatar resume')
      .sort({ createdAt: -1 })
      .lean() // evita overhead de Mongoose

    return res.status(200).json(applications)

  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

// Get an application by ID (Jobseeker or Employer can see their own application)
export const getApplicationById = async (req, res) => {
  try {
    const id = req.params.id

    const application = await Application.findById(id)
      .populate('job', 'title company')
      .populate('applicant', 'name email avatar resume')

    if (!application) {
      return res.status(404).json({
        message: 'Application not found',
        id
      })
    }

    const userId = req.user._id.toString()

    const isApplicantOwner =
      application.applicant._id.toString() === userId

    const isCompanyOwner =
      application.job?.company?.toString() === userId

    if (!isApplicantOwner && !isCompanyOwner) {
      return res.status(403).json({
        message: 'Not authorized to view this application'
      })
    }

    return res.status(200).json(application)

  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

// Update application status (Employer)
export const updateStatus = async (req, res) => {
  try {
    const { status } = req.body

    const allowedStatus = ['Applied', 'In Review', 'Rejected', 'Accepted']

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' })
    }

    const id = req.params.id

    const application = await Application.findById(id)
      .populate('job', 'company')

    if (!application) {
      return res.status(404).json({ message: 'Application not found' })
    }

    if (application.job.company.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'Not authorized to update this application'
      })
    }

    application.status = status
    await application.save()

    return res.status(200).json({
      message: 'Application status updated',
      status: application.status
    })

  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}
