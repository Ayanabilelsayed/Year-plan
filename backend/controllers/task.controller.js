import { Task } from "../models/task.models.js";

export const createTask = async (req, res) => {
    try {
        const { title, description } = req.body ?? {};
        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a task title"
            });
        }
        if (description !== undefined && typeof description !== "string") {
            return res.status(400).json({
                success: false,
                message: "Task description must be text"
            });
        }
        const newTask = await Task.create({
            title: title.trim(),
            description: description?.trim() || "",
            userId: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            task: newTask
        });

    } catch (error) {
        console.error("Task creation failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};


export const getAllTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            userId: req.user._id
        });

        res.status(200).json({
            success: true,
            tasks
        });

    } catch (error) {
        console.error("Task retrieval failed:", error.message);
        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};
