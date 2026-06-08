import { NextFunction, Request, Response } from "express";
import { adminService } from "./admin.service.js";
import AppError from "../../errors/AppError.js";
import { UserRole, UserStatus } from "../../prisma/generated/prisma/enums.js";

const createCategory = async (req: Request, res: Response) => {
  const payload = req.body;

  try {
    if (!payload.name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const category = await adminService.createCategory(payload);

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create category",
    });
  }
};

const updateCategory = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const category = await adminService.updateCategory(id, data);

    return res.status(201).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (err) {
    next(err);
  }
};

const deleteCategory = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    const category = await adminService.deleteCategory(id);

    return res.status(201).json({
      success: true,
      message: "Category deleted successfully",
      data: category,
    });
  } catch (err) {
    next(err);
  }
};

const getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await adminService.getAllUsers();
    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

const updateUserStatus = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      throw new AppError("Status is required", 400);
    }

    if (!["ACTIVE", "BANNED"].includes(status)) {
      throw new AppError("Status must be ACTIVE or BANNED", 400);
    }

    const result = await adminService.updateUserStatus(
      id,
      status as UserStatus,
    );
    res.status(200).json({
      success: true,
      message: "User status updated successfully",
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

const updateUserRole = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role) {
      throw new AppError("Role is required", 400);
    }

    if (!["ADMIN", "TUTOR", "STUDENT"].includes(role)) {
      throw new AppError("Role must be ADMIN, TUTOR, or STUDENT", 400);
    }

    const result = await adminService.updateUserRole(id, role as UserRole);

    res.status(200).json({
      success: true,
      message: "User role updated successfully",
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

const getAllBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await adminService.getAllBookings();
    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

export const adminController = {
  createCategory,
  updateCategory,
  deleteCategory,
  getAllUsers,
  updateUserStatus,
  updateUserRole,
  getAllBookings,
};
