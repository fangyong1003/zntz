import React, { Component } from 'react'
import loginbg from '../assets/bgimage.png';
import * as API from '../api/index'

export default class Login extends Component {
    a(){
        this.props.history.replace('/dashboard')
    }
      axiosPostData(){
          API.GET('/contract/v1/query/con/off/types').then((res)=>{
            if(res.code=='000000'){
              this.typeoption = res.data;
            }else{
                this.$message.error(res.msg);
            }
          })
        }
    render(){
      return (
        <div onClick={() => {this.a()}}>21234545646</div>
        // <img src={loginbg} className="bgimg" alt="bgimage"/>
      )
    }
}
