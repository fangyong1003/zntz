import React, {Component} from 'react'
import '@assets/css/public.scss'
export default class WorkBenck extends Component{
    formRef = React.createRef()
    render(){
        return(
            <div className="worbench">
                <p style={{color:'#fff',fontSize:'40px',fontWeight:'300'}}>欢迎进入
                    <span style={{fontWeight:'500'}}>浙农投资发展有限公司信管平台！</span>
                </p>
                <p style={{color:'#fff',fontSize:'20px',fontWeight:'bold',position:'absolute',bottom:'70px'}}>ZN INVESTMENT DEVELOPMENT</p>
            </div>
        )
    }
}