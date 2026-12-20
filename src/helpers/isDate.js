import moment from 'moment'

export const esFecha = (value) => {
    if(!value){
        return false;
    }

    const fecha = moment(value);
    if(fecha.isValid()){
        return true;
    }

    return false;
}