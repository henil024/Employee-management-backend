import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser"

const app = express();

// Core middlewares
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

// Healthcheck route
app.get("/api/v1/healthcheck", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Employee Management System API is running smoothly",
  });
});

import userRouter from "./routes/user.routes.js"
import employeeRouter from "./routes/employee.routes.js"

app.use("/api/v1/users",userRouter)
app.use("/api/v1/employee",employeeRouter)

export { app };