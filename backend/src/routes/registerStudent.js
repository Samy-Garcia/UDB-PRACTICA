import express from "express";
import registerStudentController from "../controllers/registerStudentController.js";

const router = express.Router();

router.post("/", registerStudentController.register);
router.post("/verify-code", registerStudentController.verifyCode);

export default router;