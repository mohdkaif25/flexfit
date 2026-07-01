import WorkoutTemplate from '../models/WorkoutTemplate.js';
import WorkoutLog from '../models/WorkoutLog.js';

// --- Workout Templates ---

// @desc    Get user workout templates
// @route   GET /api/workouts/templates
// @access  Private
export const getWorkoutTemplates = async (req, res) => {
  try {
    const templates = await WorkoutTemplate.find({ creator: req.user._id });
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new workout template
// @route   POST /api/workouts/templates
// @access  Private
export const createWorkoutTemplate = async (req, res) => {
  const { name, description, exercises } = req.body;

  try {
    const template = new WorkoutTemplate({
      name,
      description,
      exercises,
      creator: req.user._id,
    });

    const createdTemplate = await template.save();
    res.status(201).json(createdTemplate);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a workout template
// @route   DELETE /api/workouts/templates/:id
// @access  Private
export const deleteWorkoutTemplate = async (req, res) => {
  try {
    const template = await WorkoutTemplate.findOne({
      _id: req.params.id,
      creator: req.user._id,
    });

    if (template) {
      await template.deleteOne();
      res.json({ message: 'Template removed' });
    } else {
      res.status(404).json({ message: 'Template not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// --- Workout Logs ---

// @desc    Get user workout logs
// @route   GET /api/workouts/logs
// @access  Private
export const getWorkoutLogs = async (req, res) => {
  try {
    const logs = await WorkoutLog.find({ creator: req.user._id }).sort({ date: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new workout log
// @route   POST /api/workouts/logs
// @access  Private
export const createWorkoutLog = async (req, res) => {
  const { name, date, exercises, notes, duration } = req.body;

  try {
    const log = new WorkoutLog({
      name,
      date,
      exercises,
      notes,
      duration,
      creator: req.user._id,
    });

    const createdLog = await log.save();
    res.status(201).json(createdLog);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Edit a workout log
// @route   PUT /api/workouts/logs/:id
// @access  Private
export const updateWorkoutLog = async (req, res) => {
  const { name, date, exercises, notes, duration } = req.body;

  try {
    const log = await WorkoutLog.findOne({
      _id: req.params.id,
      creator: req.user._id,
    });

    if (log) {
      log.name = name || log.name;
      log.date = date || log.date;
      log.exercises = exercises || log.exercises;
      log.notes = notes || log.notes;
      log.duration = duration ?? log.duration;

      const updatedLog = await log.save();
      res.json(updatedLog);
    } else {
      res.status(404).json({ message: 'Workout log not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a workout log
// @route   DELETE /api/workouts/logs/:id
// @access  Private
export const deleteWorkoutLog = async (req, res) => {
  try {
    const log = await WorkoutLog.findOne({
      _id: req.params.id,
      creator: req.user._id,
    });

    if (log) {
      await log.deleteOne();
      res.json({ message: 'Workout log removed' });
    } else {
      res.status(404).json({ message: 'Workout log not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
