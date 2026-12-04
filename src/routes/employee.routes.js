import {Router} from "express";
import {createEmployee , getEmployeeById, updateEmployee , deleteEmployee, getAllEmployee} from "../controllers/employee.controllers.js"
import { verifyJWT } from "../middlewares/auth.middlewares.js"
import {upload} from "../middlewares/multer.middlewares.js";

const router = Router()

router.use(verifyJWT);

router.route("/")
.get(getAllEmployee)
.post(
    upload.fields([{
            name: "profilePhoto",
            maxCount: 1,
        },
        {
            name: "document",
            maxCount: 1,
        }
    ]),
    createEmployee
);

router.route("/:id").get(getEmployeeById).patch(upload.single("profilePhoto"), updateEmployee).delete(deleteEmployee);

export default router;