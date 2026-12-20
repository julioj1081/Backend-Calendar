import { EventoModel } from "../models/Eventos/EventosModel.js";

export const getEventos = async (req, res) => {
    const eventos = await EventoModel.find().populate('user', "name email");
    return res.status(200).json({
        ok: true,
        eventos,
        msg: 'Eventos disponibles'
    });
};

export const getEventoById = async (req, res) => {
    try{
        const evento = await EventoModel.findById(req.params.id);
        if(!evento){
            return res.status(404).json({
                ok: false,
                msg: 'No se encontro el evento'
            });
        }

        return res.status(200).json({
            ok:true,
            evento,
            msg: 'Evento encontrado'
        });
    }
    catch(e){
        console.log('No se encontro el evento con el id');
        return res.status(404).json({
            ok: false,
            msg: 'No se encontro el evento con ese id'
        });
    }
}

export const crearEvento = async(req, res) => {

    try{
        const evento = new EventoModel(req.body);
        evento.user = req._id;
        const eventoGuardado = await evento.save();

        return res.status(200).json({
            ok: true, 
            evento: eventoGuardado,
            msg: 'Evento creado'
        });

    }catch(e){
        console.log(e);
        res.status(500).json({
            ok: false,
            msg: 'contacte a soporte'
        });
    }
};

export const actualizarEvento = async(req, res) => {
    try{
        const eventoID = req.params.id; //http://localhost:3001/api/events/6b
        const _id = req._id; // lo toma internamente del token o pordemos enviarselo desde el body
        const evento = await EventoModel.findById(eventoID);
        if(!evento){
            return res.status(404).json({
                ok: false,
                msg: 'Evento no se encontro en la base'
            });
        }
        //Evento no puede ser modificado por otro usuario
        if(evento.user._id.toString() !== _id){
            return res.status(401).json({
                ok: false,
                msg: 'No tiene privilegio para editar esta nota'
            });
        }
        const nuevoEvento = {
            ...req.body,
            user: _id
        };
        const eventoActualizado = await EventoModel.findByIdAndUpdate(eventoID, nuevoEvento, {new: true});
        return res.status(200).json({
            ok: true, 
            eventoActualizado,
            msg: 'Evento actualizado'
        });
    }catch(e){
        console.log(e);
        return res.status(500).json({
            ok: false, 
            msg: 'contacte a soporte'
        });
    }
};

export const eliminarEvento = async(req, res) => {
    try{
        const eventoID = req.params.id;
        const evento = await EventoModel.findById(eventoID);
        const _id = req._id; //ID del usuario

        if(!evento){
            return res.status(404).json({
                ok: false,
                msg: 'No se encontro el evento'
            });
        }

        //Evento no puede ser modificado por otro usuario
        if(evento.user._id.toString() !== _id){
            return res.status(401).json({
                ok: false,
                msg: 'No tiene privilegio para eliminar esta nota'
            });
        }

        await EventoModel.findByIdAndDelete(evento);
        return res.status(200).json({
            ok: true, 
            msg: 'Evento eliminado'
        });
    }catch(e){
        console.log(e);
        return res.status(500).json({
            ok: false, 
            msg: 'contacte a soporte'
        });
    }
};