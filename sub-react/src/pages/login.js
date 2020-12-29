import React, { Component } from 'react'
import * as API from '../api/index'
import '../assets/css/login.css';
import loginLogo from '../assets/image/loginlogo.png'
import userPhone from '../assets/image/username.png'
import pwd from '../assets/image/pwd.png'
import pwdshow from '../assets/image/pwdshow.png'
import pwdhide from '../assets/image/pwdhide.png'
import { Tabs } from 'antd';
const { TabPane } = Tabs;

export default class Login extends Component {
	constructor(){
		super()
		this.state = {
			codeText:'获取验证码',
			codeDisabled:false,
		}
	}
    componentWillMount(){
		this.axiosPostData();
	}
	getCode = (event)=>{
		let seconds = 60
		let timer = setInterval(()=>{
			if(seconds>0){
				this.setState({
					codeText:`${seconds}s后重新发送`,
					codeDisabled:true,
				})
				seconds -= 1;
			}else{
				this.setState({
					codeText:'获取验证码',
					codeDisabled:false,
				})
				clearInterval(timer);
				seconds = 60;
			}
		},1000)
	}
	handleClick(key){
		console.log(key);
	}
	axiosPostData(){
        console.log('调用1')
		API.POST('/sys/v1/login/phone/pwd',{
			phone:'18626859825',
			password:'123456',
			channel:"web"
		}).then((res)=>{
		console.log('调用2')
		if(res.code==='000000'){
			this.typeoption = res.data;
		}else{
			this.$message.error(res.msg);
		}
		})
	}
    render(){
		return (
			<div className='loginOuter'>
				<div className='outer'>
					<div className='loginLeft'>
						<img src={loginLogo}/>
					</div>
					<div className='loginRight'>
						<p className='loginTitle'>信息管理平台</p>
						<Tabs defaultActiveKey="1" onChange={this.handleClick}>
							<TabPane tab="密码登录" key="1">
								<div className="loginForm">
									<p>
										<img src={userPhone}/>
										<input placeholder="手机号"/>
									</p>
									<p>
										<img src={pwd}/>
										<input placeholder="密码"/>
									</p>
									<p>
										<button>登录</button>
									</p>
								</div>
							</TabPane>
							<TabPane tab="快捷登录" key="2">
								<div className="loginForm">
									<p>
										<img src={userPhone}/>
										<input placeholder="手机号"/>
									</p>
									<p>
										<input placeholder="验证码"/>
										<span className={`getCode ${this.state.codeDisabled?'classDisabled':''}`} onClick={this.getCode}>{this.state.codeText}</span>
									</p>
									<p className="forgetPwd">
										<span>忘记密码</span>
									</p>
									<p>
										<button>登录</button>
									</p>
								</div>
							</TabPane>
						</Tabs>
					</div>
				</div>
			</div>
		)
    }
}
