import bcrypt from "bcryptjs";
import jsonwebtoken from "jsonwebtoken";

import { config } from "../../config.js";

import studentModel from "../models/student.js";

const loginStudentController = {};

loginStudentController.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        //vereficar que el email exista en la base de datos
        const studentFound = await studentModel.findOne({ email });

        if (!studentFound) {
            return res.status(400).json({ message: "estudiante no existe" });
        }

        //vereficamos que la cuenta no esta bloqueada

         //Vereficamos que la cuenta no este bloqueada
        if ( studentFound.timeOut && studentFound.timeOut > Date.now()) {
            return res.status(403).json({message: "Account is blocked. Try again later."});
        }

        //validar la contraseña
        const isMatch = await bcrypt.compare(password, studentFound.password);

        //si la contraseña no es correcta
        if (!isMatch) {
            //sumar 1 al contador de intentos fallidos
            studentFound.loginAttempts = (studentFound.loginAttempts || 0) + 1;

            if (studentFound.loginAttempts >= 5) {
                studentFound.timeOut = Date.now() + 5 * 60 * 1000; // bloquea por 5 minutos
                studentFound.loginAttempts = 0; // resetear el contador de intentos
                await studentFound.save();

                return res.status(403).json({message: "Account is blocked due to too many failed login attempts. Try again later."});
            }

            await studentFound.save();

            return res.status(400).json({message: "Invalid password"});
        }

        //resetear el contador de intentos fallidos
        studentFound.loginAttempts = 0;
        studentFound.timeOut = null;
        await studentFound.save();

        //generar un token JWT
        const token = jsonwebtoken.sign(
            //1-¿que vamos a guardar en el token?
            {id: studentFound._id, userType: "student"},
            //2- secret key
            config.JWT.secret,
            //3- tiempo de expiracion del token
            { expiresIn: "30d" }
            
        );

        //el token se guarda en una cookie
         res.cookie("authCookie", token);

        return res.status(200).json({message: "Login successful"});

    } catch (error) {
        console.error("Error en el login:", error);
        return res.status(500).json({message: "Internal server error"});
    }
};

export default loginStudentController;