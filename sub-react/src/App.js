import React, { Component } from 'react';
import { withRouter} from 'react-router-dom';
import './App.css';
import {First} from './routes/index';
import { ConfigProvider } from 'antd';
import zh_CN from 'antd/lib/locale-provider/zh_CN';
<<<<<<< HEAD
import * as API from '@api/index'
=======
import * as API from '@/api/index'
>>>>>>> origin/zntz_feature_amc
import {message } from 'antd';


class App extends Component {
  constructor(props) {
    super();
  }

  componentDidMount() {
    if(this.props.location.search.indexOf("token") !== -1){
          this.tokenLogin(this.props.location.search);
    }
  }


  tokenLogin(params) {
<<<<<<< HEAD
    API.POST('/common/sys/v1/login/code/login',{
			phone:this.state.phones,
			code:this.state.code,
			channel:"web"
		}).then(res=>{
			if(res.code==='000000'){
				window.localStorage.setItem('user',JSON.stringify(res.data))
				message.success(res.msg)
				this.props.history.push('/workBench')
			}else{
				message.error(res.msg)
			}
		})
=======
    // API.POST('/common/sys/v1/login/code/login',{
		// 	phone:this.state.phones,
		// 	code:this.state.code,
		// 	channel:"web"
		// }).then(res=>{
		// 	if(res.code==='000000'){
		// 		window.localStorage.setItem('user',JSON.stringify(res.data))
		// 		message.success(res.msg)
		// 		this.props.history.push('/workBench')
		// 	}else{
		// 		message.error(res.msg)
		// 	}
		// })

    console.log('监测到token登录');
>>>>>>> origin/zntz_feature_amc
  } 

  render() {
    return (
      <ConfigProvider locale={zh_CN}>
        <First/>
      </ConfigProvider>
    )
  }
}

export default withRouter(App);