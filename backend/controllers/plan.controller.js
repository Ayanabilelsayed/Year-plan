import { plan } from "../models/plan.models.js";

const LEVELS = ["main", "h1", "h2", "q1", "q2", "q3", "q4"];
const LEGACY_YEAR = 2026;

const getCurrentYear = () =>
  Number(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Cairo",
      year: "numeric",
    }).format(new Date())
  );

const parseYear = (value) => {
  const num = Number(value);
  return Number.isInteger(num) && num >= 2000 && num <= 2100 ? num : null;
};

const createEmptyGroupedGoals = () => {
  const grouped = {};

  LEVELS.forEach((level) => {
    grouped[level] = [];
  });

  for (let m = 1; m <= 12; m++) {
    grouped[`m${m}`] = [];

    for (let w = 1; w <= 4; w++) {
      grouped[`m${m}_w${w}`] = [];
    }
  }

  return grouped;
};

const groupGoalsByLevel = (goals = []) => {
  const grouped = createEmptyGroupedGoals();

  for (const goal of goals) {
    const level = goal.level || "main";

    if (!grouped[level]) grouped[level] = [];

    grouped[level].push({
      id: goal._id,
      _id: goal._id,
      title: goal.title,
      description: goal.description || "",
      level,
      year: goal.year ?? LEGACY_YEAR,
      done: goal.done || false,
    });
  }

  return grouped;
};

const getUserId = (req) => req.user?.id || req.user?._id;

export const getGoals = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const parsedYear = parseYear(req.query.year);
    const filter = { userId };

    if (parsedYear) {
      filter.$or =
        parsedYear === LEGACY_YEAR
          ? [{ year: parsedYear }, { year: { $exists: false } }, { year: null }]
          : [{ year: parsedYear }];
    }

    const goals = await plan.find(filter).sort({ createdAt: 1 });

    res.status(200).json({
      year: parsedYear,
      data: goals,
      grouped: groupGoalsByLevel(goals),
    });
  } catch (err) {
    console.error("Get goals error:", err);
    res.status(500).json({ message: "Failed to load goals" });
  }
};

export const createGoal = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { title, description, level, year } = req.body;

    if (!title?.trim() || !level) {
      return res.status(400).json({
        message: "title and level are required",
      });
    }

    const goalYear = parseYear(year) || getCurrentYear();

    const goal = await plan.create({
      userId,
      title: title.trim(),
      description: description?.trim() || "",
      level,
      year: goalYear,
      done: false,
    });

    res.status(201).json(goal);
  } catch (err) {
    console.error("Create goal error:", err);
    res.status(500).json({ message: "Failed to create goal" });
  }
};

export const updateGoal = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { title, description, level, done, year } = req.body;
    const updateData = {};

    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) {
      updateData.description = description.trim();
    }
    if (level !== undefined) updateData.level = level;
    if (typeof done === "boolean") updateData.done = done;
    if (year !== undefined) {
      const parsedYear = parseYear(year);
      if (!parsedYear) {
        return res.status(400).json({ message: "Invalid year" });
      }
      updateData.year = parsedYear;
    }

    const goal = await plan.findOneAndUpdate(
      { _id: req.params.id, userId },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    res.status(200).json(goal);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid goal ID" });
    }
    console.error("Update goal error:", err);
    res.status(500).json({ message: "Failed to update goal" });
  }
};

export const deleteGoal = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const goal = await plan.findOneAndDelete({
      _id: req.params.id,
      userId,
    });

    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    res.status(200).json({ message: "Goal deleted" });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid goal ID" });
    }
    console.error("Delete goal error:", err);
    res.status(500).json({ message: "Failed to delete goal" });
  }
};