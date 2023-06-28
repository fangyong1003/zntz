import React, { Component } from 'react'
import Loadable from 'react-loadable'
import * as API from '@api/index'
import loginLogo from '@assets/image/loginlogo.png'
import userPhone from '@assets/image/username.png'
import pwd from '@assets/image/pwd.png'
import pwdshow from '@assets/image/pwdshow.png'
import pwdhide from '@assets/image/pwdhide.png'
import validCode from '@assets/image/validCode.png'
import resetSuccess from '@assets/image/resetSuccess.png'
import '@assets/css/login.scss'
import * as ww from '@wecom/jssdk'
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
		this.fetchData()
	}
	componentWillUnmount(){//移除事件
		document.removeEventListener('keyup',this.keyUp);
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
	fetchData=()=>{
		this.initQrcode();
	}

	getCode = () => {
		if(this.state.phones==''){
			return
		}
		let seconds = 60
		API.GET('/sys/v1/login/code',{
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
	initQrcode = (data) => {
		//实例化对象，挂载到页面，这里返回的就是二维码
		ww.createWWLoginPanel({
			el: '#ww_login',
			params: {
			  login_type: 'CorpApp',
			  appid: 'wwbf3d667dc5365208',
			  agentid: '1000024',
			  redirect_uri: 'http://credit-test.znjf33.com:19091',
			  state: 'loginState',
			  redirect_type: 'callback',
			},
			onCheckWeComLogin({ isWeComLogin }) {
			  console.log(isWeComLogin)
			},
			onLoginSuccess({ code }) {
			  console.log({ code })
			},
			onLoginFail(err) {
			  console.log(err)
			},
		  })
	 };
	getCodes = () => {
		if(this.state.email==''){
			return
		}
		let seconds = 60
		API.GET('/sys/v1/login/email/code',{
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
		API.POST('/sys/v1/login/code/login',{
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
		API.POST('/sys/v1/login/phone/pwd',{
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
			API.GET('/sys/v1/login/email/verify',{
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
			console.log(error);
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
		API.GET('/sys/v1/login/email/forget/pwd',{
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
		API.GET('/sys/v1/menu/list').then((res)=>{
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
						<div className='loginRight'>
							<p className='loginTitle'>信息管理平台</p>
							<Tabs defaultActiveKey="1" onChange={this.handleClick}>
								<TabPane tab="密码登录" key="1">
									<div className="loginForm">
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
								</TabPane>
								<TabPane tab="快捷登录" key="2">
									{/* <div className="loginForm">
										<p className="userIcon">
											<img src={userPhone}/>
											<input placeholder="手机号" value={this.state.phones} onChange={this.phoneschange}/>
											<img src={userPhone}/>
										</p>
										<p className="pwdIcon">
											<img src={validCode}/>
											<input placeholder="验证码" value={this.state.code} onChange={this.codechange}/>
											<span className={`getCode ${this.state.codeDisabled?'classDisabled':''}`} onClick={this.getCode}>{this.state.codeText}</span>
										</p>
										<p className="forgetPwd">
											<span onClick={this.toChangePwd}>忘记密码</span>
										</p>
										<p>
											<button onClick={this.codeLogin} className={(this.state.phones=='' || this.state.code=='')?'disabledBtn':''} onKeyUp={e=>this.keyUp(e)}>登录</button>
										</p>
									</div> */}
									<div
										style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
										id="ww_login"
									></div>
								</TabPane>
							</Tabs>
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
