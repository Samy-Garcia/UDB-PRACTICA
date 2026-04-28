import nodemailer from "nodemailer"; //envía correos electrónicos
import crypto from "crypto"; //genera tokens aleatorios
import jsonwebtoken from "jsonwebtoken"; //genera tokens JWT para autenticación
import bcryptjs from "bcryptjs"; //hashea contraseñas

import  config  from "../../config.js"; //importa configuración del proyecto, como la clave secreta para JWT

import studentModel from "../models/student.js"; //importa el modelo de estudiante para interactuar con la base de datos
import { text } from "stream/consumers";

//arrey de funciones

const registerStudentController = {};

registerStudentController.register = async (req, res) => {
    try {
    //solicitar los datos del estudiante
    let { name, lastname, email, password, career, isActive, loginsAttempts, timeOut } = req.body;  

    //validar que el email no exista en la base de datos
    const student = await studentModel.findOne({ email });

    if (student) {
        return res.status(400).json({ message: "El email ya existe" });
    }

    //encriptar la contraseña
    const passwordHash = await bcryptjs.hash(password, 10);

    //generar un codigo aleatorio
    const randomCode = crypto.randomBytes(3).toString("hex");

    //guardar todo en un token JWT
    const token = jsonwebtoken.sign(
        {
            randomCode,
            name,
            lastname,
            email,
            password: passwordHash,
            career,
            isActive,
            loginsAttempts,
            timeOut
        },
        //secret key
        config.JWT.secret,
        //tiempo de expiración del token
        { expiresIn: "15m" }

    );

    //guardamos el token en una cookie
    res.cookie("registrationCookie", token, {maxAge: 15 * 60 * 1000});

    //enviar el correo de confirmación
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: config.email.user_email,
            pass: config.email.user_password
        }
    });

    //2. mailOptions -> ¿quien y como lo recibe?
    const mailOptions = {
        from: config.email.user_email,
        to: email,
        subject: "Confirmación de registro",
        text: "para verificar tu correo, ingresa el siguiente código en la aplicación: " + randomCode + " expira en 15 minutos"
    };

    //3. transporter.sendMail -> envía el correo
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error("Error al enviar el correo:", error);
            return res.status(500).json({ message: "Error al enviar el correo de confirmación" });
        }
        return res.status(200).json({ message: "Correo de confirmación enviado exitosamente" });

    });
    }
    catch (error) {
        console.log("error"+ error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

//vereficar el código de confirmación
registerStudentController.verifyCode = async (req, res) => {
    try {
        //solicitar el código de confirmación
        const { code } = req.body;

        //obtener el token de la cookie
        const token = req.cookies.registrationCookie;

        //extraer los datos del token
        const decoded = jsonwebtoken.verify(token, config.JWT.secret);
        const { randomCode: storedCode,
                name,
                lastname,
                email,
                password,
                career,
                isActive,
                loginsAttempts,
                timeOut
             } = decoded

             if (code !== storedCode) {
                return res.status(400).json({ message: "Código de confirmación incorrecto" });
             }

                //guardar el estudiante en la base de datos
                const newStudent = new studentModel({
                    name,
                    lastname,
                    email,
                    password,
                    career,
                    isActive: true,
                });

                await newStudent.save();

                //eliminar la cookie
                res.clearCookie("registrationCookie");

                return res.status(200).json({ message: "Registro exitoso" });



    } catch (error) {
        console.log("error"+ error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

export default registerStudentController;