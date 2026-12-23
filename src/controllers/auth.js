import { UsuarioModel } from "../models/Users/UsuarioModel.js";
import bcrypt from "bcryptjs";
import {generarToken} from '../helpers/jwt.js'

//http://localhost:3001/api/auth/Register
export const crearUsuario = async (req, res) => {
       try{
           const {email, password} = req.body;
           const findUsuario = await UsuarioModel.findOne({email: email});
           if(findUsuario){
               return res.status(400).json({
                   ok: false,
                   msg: 'El correo ya existe'
                });
            }
            
            //Registro en mongodb
            let usuario = new UsuarioModel(req.body);
            const salt = bcrypt.genSaltSync();
            usuario.password = bcrypt.hashSync(password, salt);
            await usuario.save();

            //GENERAR WEB TOKEN JWT
            const token = await generarToken(usuario._id, usuario.name);
            
            return res.status(201).json({
                ok: true,
                msg: "Usuario registrado correctamente",
                datos: usuario,
                token
            });
       }
       catch(e){
            res.status(500).json({
                ok: false,
                msg: 'Error hable con el administrador'
            })
       }
};

//http://localhost:3001/api/auth/Login
export const LoginUsuario = async (req, res) => {
 
    try{
        const {email, password} = req.body;

        const findUsuario = await UsuarioModel.findOne({email: email});
        if(!findUsuario){
            return res.status(400).json({
                ok: false,
                msg: 'Error no se encontro ningun usuario con ese correo'
            });
        }

        //Confirmar password encriptado
        const validPassword = bcrypt.compareSync(password, findUsuario.password);
        if(!validPassword){
            return res.status(400).json({
                ok: false,
                msg: 'Contraseña no valida'
            });
        }

        //GENERAR WEB TOKEN JWT
        const token = await generarToken(findUsuario._id, findUsuario.name);

        return res.status(200).json({
            ok: true,
            msg: "Usuario logueado",
            datos: findUsuario,
            token
        });
    }
    catch(e){
        res.status(500).json({
            ok: false,
            msg: 'Error hable con el administrador'
        })
    }
};

//http://localhost:3001/api/auth/RenovateToken
export const RevalidarToken = async (req, res) => {
    const _id = req._id;
    const name = req.name;
    const token = await generarToken(_id, name);
    return res.json({ok: true, msg: 'Revalidacion token', token: token, _id, name});
}