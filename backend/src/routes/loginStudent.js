import express from "express";
import loginStudentController from "../controllers/loginStudent.js";

const router = express.Router();

router.post("/", loginStudentController.login);

export default router;