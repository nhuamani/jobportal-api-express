import Job from '../models/Job.js'
import SavedJob from '../models/SavedJob.js'

export const saveJob = async (req, res) => {
  try {

    // validacion de user
    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({
        message: 'Only job seekers can save jobs'
      })
    }

    // Validacion de existencia de job a guardar
    const jobId = req.params.jobId

    const job = await Job.findById(jobId)
    if (!job) {
      return res.status(404).json({ message: 'Job not found' })
    }

    const saved = await SavedJob.create({
      job: jobId,
      jobseeker: req.user._id
    })

    /**  // otra opcion
    const saved = await SavedJob.findOneAndUpdate(
      { job: jobId,
       jobseeker: req.user._id
      },
      {},
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ) */

    return res.status(201).json(saved)

  } catch (err) {
    // Manejar error de duplicado correctamente Mongo lanza error: E11000 duplicate key error
    // crea una Inde
    if (err.code === 11000) {
      return res.status(400).json({
        message: 'Job already saved'
      })
    }
    res.status(500).json({ message: 'Failed to save job', error: err.message })
  }
}

export const unsaveJob = async (req, res) => {
  try {

    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({
        message: 'Only job seekers can unsave jobs'
      })
    }

    const deleted = await SavedJob.findOneAndDelete({
      job: req.params.jobId,
      jobseeker: req.user._id
    })

    if (!deleted) {
      return res.status(404).json({
        message: 'Saved job not found'
      })
    }

    return res.status(200).json({
      message: 'Job removed from saved list',
      saved: false
    })

  } catch (err) {
    res.status(500).json({ message: 'Failed to remove saved job', error: err.message })
  }
}

export const getMySavedJobs = async (req, res) => {
  try {

    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({
        message: 'Only job seekers can view saved jobs'
      })
    }

    const savedJobs = await SavedJob.find({ jobseeker: req.user._id })
      .populate({
        path: 'job',
        select: 'title location jobType company',
        populate: {
          path: 'company',
          select: 'name companyName companyLogo'
        }
      })
      //.sort({ createdAt: -1 })
      .lean()

    const jobs = savedJobs.map(s => s.job)

    return res.status(200).json({
      total: jobs.length, // savedJobs.length
      data: jobs // savedJobs
    })


  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch saved jobs', error: err.message })
  }
}

// Estilo LinkedIn Usado en: guardar posts, likes, favoritos, bookmarks
export const toggleSaveJob = async (req, res) => {
  try {
    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({
        message: 'Only job seekers can save jobs'
      })
    }

    const jobId = req.params.jobId

    // 🔍 validar que el job exista
    const job = await Job.findById(jobId)
    if (!job) {
      return res.status(404).json({ message: 'Job not found' })
    }

    // 🔄 1. intentar eliminar
    const deleted = await SavedJob.findOneAndDelete({
      job: jobId,
      jobseeker: req.user._id
    })

    // 👉 si existía → se eliminó
    if (deleted) {
      return res.status(200).json({
        message: 'Job removed from saved',
        saved: false
      })
    }

    // 👉 si no existía → se crea
    const saved = await SavedJob.create({
      job: jobId,
      jobseeker: req.user._id
    })

    return res.status(201).json({
      message: 'Job saved successfully',
      saved: true,
      data: saved
    })

  } catch (err) {
    // 🔒 protección contra duplicados (por índice único)
    if (err.code === 11000) {
      return res.status(200).json({
        message: 'Job already saved',
        saved: true
      })
    }

    return res.status(500).json({
      message: 'Failed to toggle saved job',
      error: err.message
    })
  }
}