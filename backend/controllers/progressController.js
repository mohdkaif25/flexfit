import ProgressLog from '../models/ProgressLog.js';

// @desc    Get user progress logs
// @route   GET /api/progress
// @access  Private
export const getProgressLogs = async (req, res) => {
  try {
    const logs = await ProgressLog.find({ creator: req.user._id }).sort({ date: 1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create or update progress log
// @route   POST /api/progress
// @access  Private
export const createProgressLog = async (req, res) => {
  const { date, weight, measurements, notes } = req.body;

  try {
    // Standardize date to start of day (midnight) to prevent multiple logs for the same day
    const logDate = date ? new Date(date) : new Date();
    logDate.setUTCHours(0, 0, 0, 0);

    // Find if a log already exists for this user on this day
    let log = await ProgressLog.findOne({
      creator: req.user._id,
      date: logDate,
    });

    if (log) {
      // Update existing
      log.weight = weight ?? log.weight;
      log.measurements = measurements || log.measurements;
      log.notes = notes || log.notes;
      const updatedLog = await log.save();
      res.json(updatedLog);
    } else {
      // Create new
      log = new ProgressLog({
        date: logDate,
        weight,
        measurements,
        notes,
        creator: req.user._id,
      });
      const createdLog = await log.save();
      res.status(201).json(createdLog);
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a progress log
// @route   DELETE /api/progress/:id
// @access  Private
export const deleteProgressLog = async (req, res) => {
  try {
    const log = await ProgressLog.findOne({
      _id: req.params.id,
      creator: req.user._id,
    });

    if (log) {
      await log.deleteOne();
      res.json({ message: 'Progress log removed' });
    } else {
      res.status(404).json({ message: 'Progress log not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
