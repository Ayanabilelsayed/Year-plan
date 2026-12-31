import express from "express";
import rateLimit from "express-rate-limit";
import { register } from "../controllers/user.controller.js";
import login from "../controllers/login.controller.js";
import { createTask, getAllTasks } from "../controllers/task.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal,
} from "../controllers/plan.controller.js";

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 دقيقة
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

router.post("/register", register);
router.post("/login", loginLimiter, login);

router.get("/plans", authMiddleware, getGoals);
router.post("/plans", authMiddleware, createGoal);
router.put("/plans/:id", authMiddleware, updateGoal);
router.delete("/plans/:id", authMiddleware, deleteGoal);

router.post("/task", authMiddleware, createTask);
router.get("/tasks", authMiddleware, getAllTasks);

export default router;