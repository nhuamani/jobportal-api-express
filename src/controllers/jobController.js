import Job from '../models/Job.js'

// Create a new job (Employer only)
export const createJob = async (req, res) => {
  try {
    if (req.user.role !== 'employer') {
      return res.status(403).json({ message: 'Only employers can create jobs' })
    }

    const job = await Job.create({ ...req.body, company: req.user._id })
    return res.status(201).json(job)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

// Get all jobs (public)
export const getJobs = async (req, res) => {
  const { keyword, location, category, type, minSalary, maxSalary, userId } =
    req.query

  const query = {
    isClosed: false,
    ...(keyword && { title: { $regex: keyword, $options: 'i' } }),
    ...(location && { location: { $regex: location, $options: 'i' } }),
    ...(category && { category }),
    ...(type && { type }),
  }

  if (minSalary || maxSalary) {
    query.$and = []

    if (minSalary) {
      query.$and.push({ salaryMax: { $gte: Number(minSalary) } })
    }

    if (maxSalary) {
      query.$and.push({ salaryMin: { $lte: Number(maxSalary) } })
    }

    if (query.$and.length === 0) {
      delete query.$and
    }
  }

  try {
    const jobs = await Job.find(query).populate(
      'company',
      'name companyName companyLogo',
    )

    let savedJobIds = []
    let appliedJobStatusMap = {}

    if (userId) {
      // Save Jobs
      const savedJobs = await SavedJob.find({ jobseeker: userId }).select('job')
      savedJobIds = savedJobs.map((s) => String(s.job))

      // Aplications
      const applications = await Application.find({ applicant: userId }).select('job status')

      // Map job IDs to application statuses
      applications.forEach((app) => {
        appliedJobStatusMap[String(app.job)] = app.status
      })

      // appliedJobStatusMap = applications.reduce((map, app) => {
      //   map[String(app.job)] = app.status
      //   return map
      // }, {})
    }

    // Add isSaved and applicationStatus to each job
    const jobsWithExtras = jobs.map((job) => {
      const jobIdStr = String(job._id)
      return {
        ...job.toObject(),
        isSaved: savedJobIds.includes(jobIdStr),
        applicationStatus: appliedJobStatusMap[jobIdStr] || 'Not Applied',
      }
    })

    res.status(200).json(jobsWithExtras)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

// Get jobs for logged in user (Employer can see posted jobs)
export const getJobsEmployer = async (req, res) => {
  try {
    const userId = req.user._id
    const { role } = req.user

    if (role !== 'employer') {
      return res.status(403).json({ message: 'Only employers can see posted jobs' })
    }

    const jobs = await Job.find({ company: userId })
      .populate('company', 'name companyName companyLogo')
      .lean()

    const jobsWithApplicationCounts = await Promise.all(
      jobs.map(async (job) => {
        const applicationCount = await Application.countDocuments({
          job: job._id
        })
        return {
          ...job,
          applicationCount,
        }
      })
    )
    res.status(200).json(jobsWithApplicationCounts)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get a job by ID (Public)
export const getJobById = async (req, res) => {
  try {
    const { userId } = req.query

    const job = await Job.findById(req.params.id).select('-applicants')
      .populate('company', 'name companyName companyLogo')

    if (!job) {
      return res.status(404).json({ message: 'Job not found' })
    }

    let applicationStatus = null

    if (userId) {
      const application = await Application.findOne({
        job: job._id,
        applicant: userId
      }).select('status')
      applicationStatus = application ? application.status : 'Not Applied'
    }


    res.status(200).json(
      {
        ...job.toObject(),
        applicationStatus,
      }
    )
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Update a job (Employer only)
export const updateJob = async (req, res) => {
  try {
    const jobId = req.params.id

    const job = await Job.findById(jobId).select('-applicants')

    if (!job) {
      return res.status(404).json({ message: 'Job not found' })
    }

    if (job.company.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You are not authorized to update this job'
      })
    }

    const fields = [
      'title',
      'description',
      'requirements',
      'location',
      'category',
      'jobType',
      'company'
    ]

    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field]
      }
    })

    const updatedJob = await job.save()

    return res.status(200).json(updatedJob)

  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

// Delete a job (Employer only)
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).select('-applicants')

    if (!job) return res.status(404).json({ message: 'Job not found' })

    if (job.company.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: 'You are not authorized to delete this job' })
    }

    await job.deleteOne()
    // await Job.findByIdAndDelete(req.params.id)
    res.status(200).json({ message: 'Job deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Toggle close job (Employer only)
export const toggleCloseJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)

    if (!job) return res.status(404).json({ message: 'Job not found' })

    if (job.company.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: 'You are not authorized to toggle close this job' })
    }

    job.isClosed = !job.isClosed
    await job.save()
    res.status(200).json({
      message: 'Job marked as closed successfully',
      isClosed: job.isClosed
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
