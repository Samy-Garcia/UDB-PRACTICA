import express from "express";
import registerStudentRoutes from "./src/routes/registerStudent.js";
import registerDocentRoutes from "./src/routes/registerDocent.js"; 
import loginStudent from "./src/routes/loginStudent.js"
import loginDocent from "./src/routes/loginDocent.js";
import recoveryPasswordRoutes from "./src/routes/recoveryPassword.js";


import cors from "cors";

import cookieParser from "cookie-parser";

const app = express();

app.use(cors({
     origin: ["http://localhost:5173", "http://localhost:5174"],
    //permitir el envio de cookies y credenciales
    credentials: true
}));

app.use(cookieParser());

app.use(express.json());

app.use("/api/registerStudent", registerStudentRoutes);
app.use("/api/loginStudent", loginStudent);
app.use("/api/loginDocent", loginDocent);
app.use("/api/recoveryPassword", recoveryPasswordRoutes);
app.use("/api/registerDocent", registerDocentRoutes);





export default app;