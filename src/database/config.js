import mongoose from 'mongoose';

export const dbConnection = async () => {
    try {
        await mongoose.connect(process.env.DB_CNN);
        console.log('DB Online');
    } catch (e) {
        console.log(e);
        throw new Error('Error al iniciar la base de datos');
    }
}