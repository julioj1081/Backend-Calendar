import jwt from 'jsonwebtoken';

export const generarToken = (uid, name) => {
    return new Promise((resolve, reject) => {
        const payload = { uid, name };
        jwt.sign(payload, process.env.SECRET_JWT_SEED, { expiresIn: '2h' }, (err, token) => {
            if (err) {
                console.log(err);
                return reject('No se pudo generar el token');
            }

            resolve(token);
        });
    });
};