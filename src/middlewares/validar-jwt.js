import jwt from 'jsonwebtoken';
export const validarJWT = (req, res, next) => {
    //agregar en headers en postman este valor x-token
    const token = req.header('x-token');

    if(!token){
        return res.status(401).json({
            ok: false,
            msg: 'Se requiere un token'
        });
    }

    try{
        //Payload lo genera asi
        // {
        // uid: '6b246225143865495303ac82',
        // name: 'julio',
        // iat: 1797547255,
        // exp: 1797554455
        // }
        const payload = jwt.verify(token, process.env.SECRET_JWT_SEED);
        req._id = payload.uid;
        req.name = payload.name;
    }
    catch(e){
        return res.status(401).json({
            ok: false,
            msg: 'token no válido'
        })
    }
    next();
}

