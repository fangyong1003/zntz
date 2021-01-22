export const dateTime = value=>{//yyyy-mm-dd hh:mm:ss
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
export const formatDate = value=>{//yyyy-mm-dd
    if(value){
        let d = new Date(parseInt(value)),
            year = d.getFullYear(),
            month = (d.getMonth()+1) <10 ? '0' + (d.getMonth()+1) : '' + (d.getMonth()+1),
            day = d.getDate() <10 ? '0' + d.getDate() : '' + d.getDate();
        return  year+ '-' + month + '-' + day;
    }
}
export const tableStyleFun = (index)=>{//表格斑马控制
    let className = 'lightRowStyle';
    if (index % 2 === 1){
        className = 'DeepRowStyle';
    };
    return className;
}

export const filterQueryString = (value)=>{//截取路径name
    if(value){
        let newVal = value.match(/([^?]+)$/)[1];
        let reg = new RegExp("(^|&)fileName=([^&]*)(&|$)","i");
        let r = newVal.match(reg);
        if(r!=null){
          return (r[2]);
        }else{
          return null;
        }
      }
}