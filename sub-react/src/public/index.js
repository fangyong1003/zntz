const dateTime = value=>{//yyyy-mm-dd hh:mm:ss
    if(value){
        let d = new Date(parseInt(value)),
            year = d.getFullYear(),
            month = (d.getMonth()+1) <10 ? '0' + (d.getMonth()+1) : '' + (d.getMonth()+1),
            day = d.getDate() <10 ? '0' + d.getDate() : '' + d.getDate(),
            hour = d.getHours() <10 ? '0' + d.getHours() : '' + d.getHours(),
            minutes = d.getMinutes() <10 ? '0' + d.getMinutes() : '' + d.getMinutes(),
            seconds = d.getSeconds() <10 ? '0' + d.getSeconds() : '' + d.getSeconds();
        return  year+ '-' + month + '-' + day + ' ' + hour + ':' + minutes + ':' + seconds;
    }
}
const formatDate = value=>{//yyyy-mm-dd
    if(value){
        let d = new Date(parseInt(value)),
            year = d.getFullYear(),
            month = (d.getMonth()+1) <10 ? '0' + (d.getMonth()+1) : '' + (d.getMonth()+1),
            day = d.getDate() <10 ? '0' + d.getDate() : '' + d.getDate();
        return  year+ '-' + month + '-' + day;
    }
}


export { dateTime, formatDate}