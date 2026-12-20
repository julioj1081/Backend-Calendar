import express from 'express';
import 'dotenv/config';
import authRouter from './src/routes/auth.js';
import eventsRouter from './src/routes/events.js';
import { dbConnection } from './src/database/config.js';
import cors from 'cors'

const app = express();

//Base de datos
dbConnection();

//Enable cors
app.use(cors())

//Lectura y parseo del body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//Routes
app.use('/api/auth', authRouter);
app.use('/api/events', eventsRouter);

//Middleware
app.use(express.static('public'));

app.listen(process.env.PORT, () => {
  console.log(`Server is running on http://localhost:${process.env.PORT}`);
});