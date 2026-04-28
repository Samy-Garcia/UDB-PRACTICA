import express from "express";
import loginDocentController from "../controllers/loginDocent.js";

const router = express.Router();

router.post("/", loginDocentController.login);
export default router;