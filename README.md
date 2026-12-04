# Employee Management System (EMS) — Backend API

A RESTful backend API for managing employee records, authentication, and file uploads built with **Node.js**, **Express.js**, **MongoDB**, **JWT**, and **Cloudinary**.

## Features
- **Authentication & Security:** User registration, login, logout, and access/refresh token rotation using JWT and bcrypt password hashing.
- **Role-Based Access:** Protected routes via JWT verification middleware (`hr` / `admin` roles).
- **Employee CRUD Operations:** Create, read, update, and delete employee profiles with creator tracking (`createdBy`).
- **File Uploads:** Profile photo and document uploads handled via Multer and stored on Cloudinary with automatic local temp file cleanup.
- **Search, Filter & Pagination:** Case-insensitive search (`fullName`, `email`, `employeeId`), filtering (`department`, `status`), sorting, and paginated responses.

## Tech Stack
- **Runtime & Framework:** Node.js, Express.js
- **Database & ODM:** MongoDB, Mongoose
- **Auth & Security:** JSON Web Tokens (JWT), bcrypt, cookie-parser, cors
- **Media Storage:** Multer, Cloudinary

## API Endpoints

### Auth Routes (`/api/v1/users`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/register` | Register a new HR/Admin user | Public |
| `POST` | `/login` | Login and receive access/refresh tokens | Public |
| `POST` | `/logout` | Logout user and clear refresh token | Protected |
| `POST` | `/refresh-token` | Generate a new access token | Public |
| `GET` | `/current-user` | Fetch logged-in user profile | Protected |

### Employee Routes (`/api/v1/employees`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/` | Create employee (supports `profilePhoto` & `document` files) | Protected |
| `GET` | `/` | Get all employees (supports `search`, `department`, `status`, `sortBy`, `sortType`, `page`, `limit`) | Protected |
| `GET` | `/:id` | Get single employee details by MongoDB `_id` | Protected |
| `PATCH` | `/:id` | Update employee details or replace uploaded files | Protected |
| `DELETE` | `/:id` | Delete an employee record | Protected |

## Setup & Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/henil024/Employee-management-backend.git
   cd Employee-management-backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory based on `.env.sample` and add your MongoDB, JWT, and Cloudinary credentials.
4. Start the development server:
   ```bash
   npm run dev
   ```