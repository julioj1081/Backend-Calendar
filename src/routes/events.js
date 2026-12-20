import { Router } from "express";
import {getEventos, crearEvento, actualizarEvento, eliminarEvento, getEventoById} from '../controllers/events.js';
import { validarJWT } from "../middlewares/validar-jwt.js";
import { check } from "express-validator";
import { validarCampos } from "../middlewares/validar-campos.js";
import { esFecha } from "../helpers/isDate.js";

const router = Router();

//Todas tienen el middleware
router.use(validarJWT);


//http://localhost:3001/api/events
router.get('/', getEventos);

//http://localhost:3001/api/events
router.post('/',[
    check('title', 'El titulo es obligatorio').not().isEmpty(),
    check('note', 'Incluye una descripción a la nota es obligatorio').not().isEmpty(),
    check('start', 'Fecha de inicio es obligatoria').custom(esFecha),
    check('end', 'Fecha de finalización es obligatoria').custom(esFecha),
    validarCampos
], crearEvento);


//http://localhost:3001/api/events/abcd
router.put('/:id', [validarJWT], actualizarEvento);

//http://localhost:3001/api/events/GetEvent/abcd
router.get('/GetEvent/:id', [validarJWT], getEventoById);

//http://localhost:3001/api/events/abcd
router.delete('/:id', [validarJWT], eliminarEvento);

export default router;