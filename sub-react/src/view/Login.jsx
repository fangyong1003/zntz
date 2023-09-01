import React, { Component } from 'react'
import * as API from '@api/index'
import loginLogo from '@assets/image/loginlogo.png'
import userPhone from '@assets/image/username.png'
import pwd from '@assets/image/pwd.png'
import pwdshow from '@assets/image/pwdshow.png'
import pwdhide from '@assets/image/pwdhide.png'
import arrow from '@assets/image/arrow.png'
import qr from '@assets/image/qr.png'
import resetSuccess from '@assets/image/resetSuccess.png'
import '@assets/css/login.scss'
import * as ww from '@wecom/jssdk';
import { Tabs, Form, Input, Steps, message } from 'antd';
const { TabPane } = Tabs;
const { Step } = Steps;

export default class Login extends Component {
	constructor(...props){
		super(...props)
		this.state = {
			codeText:'获取验证码',
			codeDisabled:false,
			codeTexts:'获取校验码',
			codeDisableds:false,
			pwdToggle:false,
			qrVisible:false,
			inputType:'password',
			islogin:true,
			processStatus:0,
			phone:'',
			password:'',
			phones:'',
			email:'',
			emailCodes:'',
			emailError:'',
			codeError:'',
			newPwd:'',
			newPwdConfirm:'',
			tabKey:1,
		}
		this.firstformRef = React.createRef();
	}
	componentDidUpdate(){//添加事件
		document.addEventListener('keyup',this.keyUp);
	}
	componentWillUnmount(){//移除事件
		document.removeEventListener('keyup',this.keyUp);
	}

	wwLogin=(obj)=>{
		const item = document.querySelector('#ww_login')
		item.innerHTML = '';

		let that = this;
		ww.createWWLoginPanel({
		  el: '#ww_login',
		  params: {
			login_type: obj.loginType,
			appid: obj.appId,
			agentid: obj.agentId,
			redirect_uri: obj.redirectUri,
			state: obj.state,
			redirect_type: 'callback',
			panel_size: 'small'
		  },
		  onCheckWeComLogin({isWeComLogin}) {
			console.log(isWeComLogin);
		  },
		  onLoginSuccess({code}) {
			console.log(code);
			that.getCacheLogin(code, obj.state);
		  },
		  onLoginFail(err) {
			console.log(err);
		  }
		});
	  }

	  getCacheLogin=(code, state)=>{
		if (code != '') {
		API.POST('/common/sys/v1/login/ww/login',{
			'code': code,
			'state': state,
			"channel": "RISK4.0"
		}).then(res=>{
			if(res.code==='000000'){
				window.localStorage.setItem('user',JSON.stringify(res.data))
				message.success(res.msg)
				this.props.history.push('/workBench')
			}else{
				message.error(res.msg)
			}
		})

		}
	  }

	closepwd = () => {
		this.setState({
			processStatus:0,
			islogin:true,
			email:'',
			emailCodes:'',
			emailError:'',
			codeError:'',
			newPwd:'',
			newPwdConfirm:'',
			pwdEqualError:'',
		})
	}
	getCode = () => {
		if(this.state.phones==''){
			return
		}
		let seconds = 60
		API.GET('/common/sys/v1/login/code',{
			phone:this.state.phones,
			codeType:1,
		}).then(res=>{
			if(res.code==='000000'){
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
			}else{
				message.error(res.msg)
			}
		})
	}
	getCodes = () => {
		if(this.state.email==''){
			return
		}
		let seconds = 60
		API.GET('/common/sys/v1/login/email/code',{
			email:this.state.email,
		}).then(res=>{
			if(res.code==='000000'){
				let timer = setInterval(()=>{
					if(seconds>0){
						this.setState({
							codeTexts:`${seconds}s后重新发送`,
							codeDisableds:true,
							emailError:'',
						})
						seconds -= 1;
					}else{
						this.setState({
							codeTexts:'获取验证码',
							codeDisableds:false,
						})
						clearInterval(timer);
						seconds = 60;
					}
				},1000)
			}else{
				this.setState({
					emailError:res.msg,
				})
			}
		})
	}
	emailChange = event => {
		this.setState({
			email:event.target.value
		})
	}
	emailcodesChange = event => {
		this.setState({
			emailCodes:event.target.value
		})
	}
	eyeToggle = () => {
		if(this.state.pwdToggle){
			this.setState({
				inputType:'password',
				pwdToggle:false,
			})
		}else{
			this.setState({
				inputType:'text',
				pwdToggle:true,
			})
		}
	}

	qrToggle= () => {
			this.setState({
				qrVisible:!this.state.qrVisible,
			},()=>{
				if(this.state.qrVisible){
					API.GET('/common/sys/v1/login/ww/build/panel').then(res=>{
						if(res.code==='000000'){
							this.wwLogin(res.data);
						}else{
							message.error(res.msg)
						}
					})
				}
			})
		
	}

	toChangePwd = () => {
		this.setState({
			islogin:false
		})
	}
	handleClick = key => {
		if(key=='1'){
			this.setState({
				tabKey:key,
				phone:'',
				password:'',
			})
		}else if(key=='2'){
			this.setState({
				tabKey:key,
				phones:'',
				code:'',
			})

		}
	}
	codeLogin = () => {
		if(this.state.phones=='' || this.state.code==''){
			return
		}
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
	}
	login = ()=>{
		if(this.state.phone=='' || this.state.password==''){
			return
		}
		API.POST('/common/sys/v1/login/phone/pwd',{
			phone:this.state.phone,
			password:this.state.password,
			channel:"web"
		}).then(res=>{
			if(res.code==='000000'){
				window.localStorage.setItem('user',JSON.stringify(res.data))
				this.getRouters();
				message.success(res.msg)
				this.props.history.push('/workBench')
			}else{
				message.error(res.msg)
			}
		})
	}
	codechange = event=> {
		this.setState({
			code:event.target.value
		})
	}
	phoneschange = event => {
		this.setState({
			phones:event.target.value
		})
	}
	phonechange = event => {
		this.setState({
			phone:event.target.value
		})
	}
	pwdchange = event => {
		this.setState({
			password:event.target.value
		})
	}
	validEmail = async ()=>{
		if(this.state.email=='' || this.state.emailCodes==''){
			return
		}
		try{
			await this.firstformRef.current.validateFields();
			API.GET('/common/sys/v1/login/email/verify',{
				email:this.state.email,
				code:this.state.emailCodes,
			}).then(res=>{
				if(res.code==='000000'){
					this.setState({
						processStatus:1,
						codeError:'',
						reqNo:res.data
					})
				}else{
					this.setState({
						codeError:res.msg,
					})
				}
			})
		}catch(error){
			this.setState({
				emailError:error.msg
			})
		}
	};
	newPwdChange = event => {
		this.setState({
			newPwd:event.target.value
		})
	}
	newPwdConfirmChange = (event)=>{
		this.setState({
			newPwdConfirm:event.target.value
		})
	}
	confrimPwd = () => {
		if(this.state.newPwd=='' || this.state.newPwdConfirm==''){
			return
		}
		if(this.state.newPwd!= this.state.newPwdConfirm){
			this.setState({
				pwdEqualError:'两次密码不一致，请确认后重新输入',
			})
			return
		}else{
			this.setState({
				pwdEqualError:'',
			})
		}
		API.GET('/common/sys/v1/login/email/forget/pwd',{
			newPwd:this.state.newPwd,
			reqNo:this.state.reqNo,
		}).then(res=>{
			if(res.code==='000000'){
				this.setState({
					processStatus:2,
				})
			}else{
				message.error(res.msg)
			}
		})
	};
	successFul = () => {
		this.setState({
			processStatus:0,
			islogin:true,
			email:'',
			emailCodes:'',
			emailError:'',
			codeError:'',
			newPwd:'',
			newPwdConfirm:'',
			pwdEqualError:'',
		})
	};
	getRouters(){
		API.GET('/common/sys/v1/menu/list').then((res)=>{
			if(res.code === '000000'){
				window.localStorage.setItem('mockroute',JSON.stringify(this.routerfilter(res.data)))
			}
		})
	};
	routerfilter(data){
		let arr = [];
		for(var i = 0; i < data.length; i++){
			arr[i] = {
				path:data[i].path,
				name:data[i].name,
				component: '',
				iconCls: data[i].iconCls,
				remark:data[i].remark
			}
			var children = data[i].menuChilds;
			if(children.length>0){
				arr[i]= Object.assign({}, arr[i], {children:[]})
				for(var j = 0; j < children.length; j++){
					let y =require(`../${children[j].path}`).default;
					arr[i].children[j] = {
						path: children[j].href,
						component:y,
						name: children[j].name,
						meta:children[j].meta
					}
				}
			}
		}
		return arr;
	};
	keyUp = e => {
		var keyCode = e.keyCode;
		if(keyCode==13&&this.props.location.pathname=='/login'){
			if(this.state.tabKey==1){
				this.login();
			}else if(this.state.tabKey==2){
				this.codeLogin();
			}
		}
	}
    render(){
		let currentState;
		let publicHtml;
		publicHtml= (
			<div>
				<p className="changeTitle">
					<span>信息管理平台</span>
					<span className="closeChangepwd" onClick={this.closepwd}>×</span>
				</p>
				<Steps progressDot current={this.state.processStatus} className="changeProcess">
					<Step title="验证身份"/>
					<Step title="重置登录密码"/>
					<Step title="重置成功"/>
				</Steps>
			</div>
		)
		if(this.state.processStatus==0){
			currentState = (
				<div className='changeOuter'>
					<div className='outCenter'>
						{publicHtml}
						<div className="changepwd">
							<Form name="first" initialValues={{remember: true}} ref={this.firstformRef}>
							<Form.Item label="邮箱或手机号">
								<Form.Item name="email">
									<Input placeholder="请输入" bordered={false} value={this.state.email} onChange={this.emailChange}/>
								</Form.Item>
								<span className="errStyle">{this.state.emailError}</span>
							</Form.Item>
								<Form.Item label="校验码">
									<Form.Item name="emailCodes">
										<Input placeholder="请输入" bordered={false} value={this.state.emailCodes} onChange={this.emailcodesChange}/>
									</Form.Item>
									<span className={`getEmailCode ${this.state.codeDisableds?'classDisabled':''}`} onClick={this.getCodes}>{this.state.codeTexts}</span>
									<span className="errStyle">{this.state.codeError}</span>
								</Form.Item>
								<Form.Item className="centerItem">
									<button className={`submitButton firstbtn ${(this.state.email=='' || this.state.emailCodes=='')?'disabledBtn':''}`} onClick={this.validEmail}>确 定</button>
								</Form.Item>
							</Form>
						</div>
					</div>
				</div>
			)
		}else if(this.state.processStatus==1){
			currentState = (
				<div className='changeOuter'>
					<div className='outCenter'>
						{publicHtml}
						<div className="changepwd spicial">
							<Form name="second" initialValues={{remember: true}}>
								<Form.Item label="新密码" name="newPwd">
									<Input placeholder="请输入" bordered={false} value={this.state.newPwd} onChange={this.newPwdChange}/>
								</Form.Item>
								<Form.Item label="确认密码">
									<Form.Item name="password">
									<Input placeholder="请输入" bordered={false} value={this.state.newPwdConfirm} onChange={this.newPwdConfirmChange}/>
									</Form.Item>
									<span className="errStyle">{this.state.pwdEqualError}</span>
								</Form.Item>
								<Form.Item className="centerItem">
									<button className="submitButton" onClick={this.confrimPwd}>确 定</button>
								</Form.Item>
							</Form>
						</div>
					</div>
				</div>
			)
		}else if(this.state.processStatus==2){
			currentState = (
				<div className='changeOuter'>
					<div className='outCenter'>
						{publicHtml}
						<div className="successComponent">
							<span className="successCircle">
								<img src={resetSuccess}/>
							</span>
							<p>登录密码重置成功</p>
							<p>
								<button className="submitButton" onClick={this.successFul}>确 定</button>
							</p>
						</div>
					</div>
				</div>
			)
		}
		if(this.state.islogin){
			return (
				<div className='loginOuter'>
					<div className='outer'>
						<div className='loginLeft'>
							<img src={loginLogo}/>
						</div>
						<div className={this.state.qrVisible?'bf loginRight':'loginRight'}>
							<img src={this.state.qrVisible?arrow:qr} className='arrow'  onClick={this.qrToggle}/>
							{
								!this.state.qrVisible?<p className='loginTitle'>信息管理平台</p>:null
							}
							<div  id="ww_login" style={{display:this.state.qrVisible?'block':'none'}}></div>
							<div className="loginForm" style={{display:this.state.qrVisible?'none':'block'}}>
									<p className="userIcon">
										<img src={userPhone}/>
										<input placeholder="手机号" value={this.state.phone} onChange={this.phonechange}/>
									</p>
									<p className="pwdIcon">
										<img src={pwd}/>
										<input type={this.state.inputType} placeholder="密码" value={this.state.password} onChange={this.pwdchange}/>
										<img src={this.state.pwdToggle?pwdshow:pwdhide} className='eyeImg' onClick={this.eyeToggle}/>
									</p>
									<p className="forgetPwd">
										<span onClick={this.toChangePwd}>忘记密码</span>
									</p>
									<p>
										<button onClick={this.login} className={(this.state.phone=='' || this.state.password=='')?'disabledBtn':''} onKeyUp={this.keyUp}>登录</button>
									</p>
							</div>
						</div>
					</div>
				</div>
			)
		}else{
			return(
				<div>
					{currentState}
				</div>
			)
		}
    }
}
