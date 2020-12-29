import React, { Component } from 'react'
import * as API from '../api/index'
import '../assets/css/login.css';
import loginLogo from '../assets/image/loginlogo.png'
import { Tabs } from 'antd';
const { TabPane } = Tabs;

export default class Login extends Component {
    a(){
<<<<<<< HEAD
      	console.log(this.props)
    }
    componentWillMount(){
		this.a()
		this.axiosPostData();
	}
	
	handleClick(key) {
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
		if(res.code=='000000'){
			this.typeoption = res.data;
		}else{
			this.$message.error(res.msg);
		}
		})
	}
    render(){
		return (
			<div className='loginOuter'>
				{JSON.stringify(this.props)}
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
										<input placeholder="手机号"/>
									</p>
									<p>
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
										<input placeholder="手机号"/>
									</p>
									<p>
										<input placeholder="验证码"/>
										<span>发送验证码</span>
									</p>
									<p>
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
=======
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
>>>>>>> d2a25e53b5bc00258a7e22db72fe932683ebfd43
    }
}
