import { Schema, model } from "mongoose";
const EventoSchema = Schema({
    title:{
        type:String,
        required: true
    },
    note: {
        type: String,
        required: true
    },
    start: {
        type: Date,
        required: true
    },
    end: {
        type: Date,
        required: true
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true,
    }
});


export const EventoModel = model('Eventos', EventoSchema);