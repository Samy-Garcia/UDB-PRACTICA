import bcrypt from "bcryptjs";
import jsonwebtoken from "jsonwebtoken";

import { config } from "../../config.js";

import studentModel from "../models/docent.js";

const loginDocentController = {};

loginDocentController.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        //vereficar que el email exista en la base de datos
        const docentFound = await studentModel.findOne({ email });

        if (!docentFound) {
            return res.status(400).json({ message: "docente no existe" });
        }

        //vereficamos que la cuenta no esta bloqueada

         //Vereficamos que la cuenta no este bloqueada
        if ( docentFound.timeOut && docentFound.timeOut > Date.now()) {
            return res.status(403).json({message: "Account is blocked. Try again later."});
        }

        //validar la contraseña
        const isMatch = await bcrypt.compare(password, docentFound.password);

        //si la contraseña no es correcta
        if (!isMatch) {
            //sumar 1 al contador de intentos fallidos
            docentFound.loginAttempts = (docentFound.loginAttempts || 0) + 1;

            if (docentFound.loginAttempts >= 5) {
                docentFound.timeOut = Date.now() + 5 * 60 * 1000; // bloquea por 5 minutos
                docentFound.loginAttempts = 0; // resetear el contador de intentos
                await docentFound.save();

                return res.status(403).json({message: "Account is blocked due to too many failed login attempts. Try again later."});
            }

            await docentFound.save();

            return res.status(400).json({message: "Invalid password"});
        }

        //resetear el contador de intentos fallidos
        docentFound.loginAttempts = 0;
        docentFound.timeOut = null;
        await docentFound.save();

        //generar un token JWT
        const token = jsonwebtoken.sign(
            //1-¿que vamos a guardar en el token?
            {id: docentFound._id, userType: "docent"},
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

export default loginDocentController;