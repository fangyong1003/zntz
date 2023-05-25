import * as API from '@api/index';
export const dateTime = value => {//yyyy-mm-dd hh:mm:ss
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
export const formatDate = value => {//yyyy-mm-dd
    if(value){
        let d = new Date(parseInt(value)),
            year = d.getFullYear(),
            month = (d.getMonth()+1) <10 ? '0' + (d.getMonth()+1) : '' + (d.getMonth()+1),
            day = d.getDate() <10 ? '0' + d.getDate() : '' + d.getDate();
        return  year+ '-' + month + '-' + day;
    }
}
export const tableStyleFun = index => {//表格斑马控制
    let className = 'lightRowStyle';
    if (index % 2 === 1){
        className = 'DeepRowStyle';
    };
    return className;
}

export const filterQueryString = value => {//截取路径name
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

export const chineseStr = money => {//金额大写
    var cnNums = new Array("零", "壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖"); //汉字的数字
    var cnIntRadice = new Array("", "拾", "佰", "仟"); //基本单位
    var cnIntUnits = new Array("", "万", "亿", "兆"); //对应整数部分扩展单位
    var cnDecUnits = new Array("角", "分", "毫", "厘"); //对应小数部分单位
    var cnInteger = "整"; //整数金额时后面跟的字符
    var cnIntLast = "元"; //整型完以后的单位
    var maxNum = 999999999999999.9999; //最大处理的数字
    var IntegerNum; //金额整数部分
    var DecimalNum; //金额小数部分
    var ChineseStr = ""; //输出的中文金额字符串
    var parts; //分离金额后用的数组，预定义
    var Symbol="";//正负值标记
    if (money == "") {
        return "";
    }
    money = parseFloat(money);
    if (money >= maxNum) {
        alert('超出最大处理数字');
        return "";
    }
    if (money == 0) {
        ChineseStr = cnNums[0] + cnIntLast + cnInteger;
        return ChineseStr;
    }
    if(money<0)
    {
        money=-money;
        Symbol="负 ";
    }
    money = money.toString(); //转换为字符串
    if (money.indexOf(".") == -1) {
        IntegerNum = money;
        DecimalNum = '';
    } else {
        parts = money.split(".");
        IntegerNum = parts[0];
        DecimalNum = parts[1].substr(0, 4);
    }
    if (parseInt(IntegerNum, 10) > 0) { //获取整型部分转换
        var zeroCount = 0;
        var IntLen = IntegerNum.length;
        for (var i = 0; i < IntLen; i++) {
            var n = IntegerNum.substr(i, 1);
            var p = IntLen - i - 1;
            var q = p / 4;
            var m = p % 4;
            if (n == "0") {
                zeroCount++;
            }
            else {
                if (zeroCount > 0) {
                    ChineseStr += cnNums[0];
                }
                zeroCount = 0; //归零
                ChineseStr += cnNums[parseInt(n)] + cnIntRadice[m];
            }
            if (m == 0 && zeroCount < 4) {
                ChineseStr += cnIntUnits[q];
            }
        }
        ChineseStr += cnIntLast;
        //整型部分处理完毕
    }
    if (DecimalNum != '') { //小数部分
        var decLen = DecimalNum.length;
        for (var i = 0; i < decLen; i++) {
            var n = DecimalNum.substr(i, 1);
            if (n != '0') {
                ChineseStr += cnNums[Number(n)] + cnDecUnits[i];
            }
        }
    }
    if (ChineseStr == '') {
        ChineseStr += cnNums[0] + cnIntLast + cnInteger;
    } else if (DecimalNum == '') {
        ChineseStr += cnInteger;
    }
    ChineseStr = Symbol +ChineseStr;
    return ChineseStr;
}

export const isChinese = strValue => {//判断是否全中文
    let reg = /[^\u4e00-\u9fa5]/;
    if(reg.test(strValue))return true;
    return false;
}


export const authUrl = (url,props,extra) =>{
    API.GET('/common/sys/v1/menu/list').then((res)=>{
        if(res.code === '000000'){
          let pp =res.data;
          let tt =[];
          for(var i in pp){
            for(var j in pp[i].menuChilds){
              tt.push(
                {
                    path: pp[i].menuChilds[j].href,
                    meta:pp[i].menuChilds[j].meta
                }
              )
            }
          }
          for(var i in  tt){
            if(url == tt[i].path){
                props.history.push({
                    pathname:tt[i].path,
                    state:tt[i].meta,
                    search:extra
              })
            }
          }
        }
      })
}

export const filterThousands = value => {//截取千分位
    if(value){
        return (value+ '').replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g,'$1,');
      }
}
