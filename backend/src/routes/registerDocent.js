import express from "express";
import registerDocentController from "../controllers/registerDocentController.js";

const router = express.Router();

router.post("/", registerDocentController.register);
router.post("/verify-code", registerDocentController.verifyCode);

export default router;