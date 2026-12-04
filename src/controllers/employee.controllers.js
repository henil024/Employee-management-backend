import mongoose from 'mongoose';
import {asyncHandler} from '../utils/asyncHandler.js';
import {ApiError} from '../utils/ApiError.js'
import {Employee} from '../models/employee.models.js';
import {ApiResponse} from '../utils/ApiResponse.js'
import { uploadCloudinary } from "../utils/cloudinary.js";

const createEmployee = asyncHandler(async (req, res) => {
    const {
        employeeId,
        fullName,
        email,
        phone,
        department,
        designation,
        salary,
        status,
    } = req.body;

    if ([employeeId, fullName, email, phone, department, designation].some((field) => !field || field.trim() === "") || salary === undefined) {
        throw new ApiError(400, "All fields are required")
    }

    const existedEmployee = await Employee.findOne({
        $or: [{
                employeeId: employeeId.toUpperCase()
            },
            {
                email: email.toLowerCase()
            },
        ],
    });
    if (existedEmployee) {
        throw new ApiError(
            409,
            "Employee with this Employee ID or Email already exists"
        );
    }

    const profilePhotoLocalPath = req.files ?.profilePhoto ?.[0]?.path;
    const documentLocalPath = req.files ?.document ?.[0] ?.path;

    if (!profilePhotoLocalPath) {
        throw new ApiError(400, "Profile photo file is required");
    }
 const profilePhoto = await uploadCloudinary(profilePhotoLocalPath);
  if (!profilePhoto) {
    throw new ApiError(400, "Failed to upload profile photo on Cloudinary");
  }

  let documentUrl = "";
  if (documentLocalPath) {
    const uploadedDoc = await uploadCloudinary(documentLocalPath);
    documentUrl = uploadedDoc?.url || "";
  }
  const employee = await Employee.create({
    employeeId,
    fullName,
    email,
    phone,
    department,
    designation,
    salary: Number(salary),
    status: status || "Active",
    profilePhoto: profilePhoto.url,
    document: documentUrl,
    createdBy: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201,employee, "Employee Created SuccessFully"));
});

const getEmployeeById =  asyncHandler(async(req,res)=>{
    const {id} = req.params;
    
    if(!mongoose.isValidObjectId(id)){
        throw new ApiError(400,"invalid employee ID format")
    }
    const employee = await Employee.findById(id).populate(
        "createdBy",
        "FullName email role"
    );

    if(!employee){
        throw new ApiError(404, "Employee not found");
    }
    return res
    .status(200)
    .json(new ApiResponse(200, employee, "Employee fetched successfully"));
});

const updateEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid employee ID format");
  }

  const employee = await Employee.findById(id);
  if (!employee) {
    throw new ApiError(404, "Employee not found");
  }

  const { fullName, phone, department, designation, salary, status } = req.body;

  if (fullName) employee.fullName = fullName;
  if (phone) employee.phone = phone;
  if (department) employee.department = department;
  if (designation) employee.designation = designation;
  if (salary !== undefined) employee.salary = Number(salary);
  if (status) employee.status = status;

  const profilePhotoLocalPath = req.file?.path;
  if (profilePhotoLocalPath) {
    const profilePhoto = await uploadCloudinary(profilePhotoLocalPath);
    if (!profilePhoto?.url) {
      throw new ApiError(400, "Error while uploading new profile photo");
    }
    employee.profilePhoto = profilePhoto.url;
  }

  await employee.save();

  return res
    .status(200)
    .json(new ApiResponse(200, employee, "Employee updated successfully"));
});

const deleteEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid employee ID format");
  }

  const deletedEmployee = await Employee.findByIdAndDelete(id);

  if (!deletedEmployee) {
    throw new ApiError(404, "Employee not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Employee deleted successfully"));
});

const getAllEmployee = asyncHandler(async(req,res)=>{
  const {
    page = 1,
    limit = 10,
    search = "",
    department,
    status,
    sortBy = "createdAt",
    sortType = "desc",
  } = req.query

  const query ={};

  if(search.trim() !== ""){
    query.$or= [
      { fullName: { $regex: search.trim(), $options: "i" } },
      { email: { $regex: search.trim(), $options: "i" } },
      { employeeId: { $regex: search.trim(), $options: "i" } },
    ]
  }

  if (department) {
    query.department = department;
  }
  if (status) {
    query.status = status;
  }

  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const limitNumber = Math.max(1, parseInt(limit, 10) || 10);
  const skip = (pageNumber - 1) * limitNumber;

  const sortOrder = sortType === "asc" ? 1 : -1;

  const [employees, totalEmployees] = await Promise.all([
    Employee.find(query)
      .populate("createdBy", "fullName email")
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limitNumber),
    Employee.countDocuments(query),
  ]);

  const totalPages = Math.ceil(totalEmployees / limitNumber);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        employees,
        pagination: {
          totalEmployees,
          totalPages,
          currentPage: pageNumber,
          limit: limitNumber,
          hasNextPage: pageNumber < totalPages,
          hasPrevPage: pageNumber > 1,
        },
      },
      "Employees fetched successfully"
    )
  );

})

export {createEmployee,getEmployeeById,updateEmployee, deleteEmployee ,uploadCloudinary,getAllEmployee  }