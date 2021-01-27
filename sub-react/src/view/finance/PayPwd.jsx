import React,{Component} from 'react';
import {withRouter} from "react-router-dom";
import '@assets/css/public.scss';
import * as API from '@api/index'
import md5 from 'js-md5'
import { message, Button, Card, Form, Row, Col, Input } from 'antd';

class PayPwd extends Component {
    formRef = React.createRef()
    formRefs = React.createRef()
	state = {
        process:1,
        validStr:'获取验证码',
        codeDisableds:false,
        resToken:'',
    };
    UNSAFE_componentWillMount(){
    }
    componentDidMount(){
    }
	submitPwd = async () => {
		const values = await this.formRef.current.validateFields();
		API.GET('/sys/v1/operator/transaction/pwd/reset',{
            newPwd:md5(values.newPwd),
            confirmPwd:md5(values.renewPass),
            token:this.state.resToken,
        }).then(res=>{
			if(res.code=='000000'){
                message.success(res.msg)
                setTimeout(()=>window.location.reload(),2000)
			}else{
				message.error(res.msg)
			}
		})
	}
    validCode = async () => {
		const values = await this.formRefs.current.validateFields();
		API.GET('/sys/v1/operator/transaction/check/code',values).then(res=>{
			if(res.code=='000000'){
                this.setState({
                    process:2,
                    resToken:res.data.token
                })
			}else{
                this.setState({
                    resToken:''
                })
				message.error(res.msg)
			}
		})
    }
	getCodes = () => {
        const userInfo = JSON.parse(window.localStorage.getItem('user'));
		if(userInfo.mobile==''){
			return
		}
		let seconds = 60
		API.GET('/sys/v1/login/code',{phone:userInfo.mobile,codeType:2,}).then(res=>{
			if(res.code==='000000'){
				let timer = setInterval(()=>{
					if(seconds>0){
						this.setState({
							validStr:`${seconds}s后重新发送`,
							codeDisableds:true,
							emailError:'',
						})
						seconds -= 1;
					}else{
						this.setState({
							validStr:'获取验证码',
							codeDisableds:false,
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
	//新密码一致校验
	handleCheckPwd = async (rules,value,callback) => {
		let cfmPwd = await  this.formRef.current.getFieldValue('renewPass');
		if(cfmPwd && cfmPwd != value){
			return Promise.reject(new Error('两次密码输入不一致'))
		}else{
			return Promise.resolve();
		}
	}

	//确认密码校验一致
	handleCfmPwd = async (rules,value,callback) => {
		let loginpass = await  this.formRef.current.getFieldValue('newPwd');
		if(loginpass && loginpass != value){
			return Promise.reject(new Error('两次密码输入不一致'))
		}else{
			return Promise.resolve();
		}
	}
  	render(){
		const layouts = {
            labelCol: { span: 6 },
            wrapperCol: { span: 16 },
        };
        const userInfo = JSON.parse(window.localStorage.getItem('user'));
		return (
            this.state.process==2?
            <Card title="修改密码" style={{width:'600px',margin:'0 auto',marginTop:'200px'}}>
                <Form {...layouts} name="basic" ref={this.formRef} className="common_formStyle">
                    <Row>
                        <Col span={24}>
                            <Form.Item label="新密码：" name="newPwd" rules={[
                                {required: true,message: '请输入'},
                                {validator:(rules,value,callback)=>this.handleCheckPwd(rules,value,callback)}]}>
                                <Input.Password/>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={24}>
                            <Form.Item label="确认新密码：" name="renewPass" rules={[
                                {required: true,message: '请输入'},
                                {validator:(rules,value,callback)=>this.handleCfmPwd(rules,value,callback)}]}>
                                <Input.Password/>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={24} style={{textAlign:'center'}}>
                            <Button className="goldBtn" onClick={this.submitPwd}>下一步</Button>
                        </Col>
                    </Row>
                </Form>
            </Card>:
            <Card title="修改密码" style={{width:'600px',margin:'0 auto',marginTop:'200px'}}>
                <Form {...layouts} name="basic" ref={this.formRefs} className="common_formStyle">
                    <Row>
                        <Col span={24}>
                            <Form.Item label="手机号码：">
                                <span style={{lineHeight:'40px',marginRight:'78px'}}>{userInfo.mobile}</span>
                                <Button type="link" onClick={this.getCodes} className={this.state.codeDisableds?'classDisabled':''}>{this.state.validStr}</Button>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={24}>
                            <Form.Item label="验证码：" name="code" rules={[{required: true,message: '请输入'}]}>
                                <Input/>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={24} style={{textAlign:'center'}}>
                            <Button className="goldBtn" onClick={this.validCode}>确 定</Button>
                        </Col>
                    </Row>
                </Form>
            </Card>
		);
  	}
}
export default withRouter(PayPwd)
