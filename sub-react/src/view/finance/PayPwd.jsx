import React,{Component} from 'react';
import {withRouter} from "react-router-dom";
import '@assets/css/public.scss';
import * as API from '@api/index'
import { message, Button, Card, Form, Row, Col, Input } from 'antd';

export default class PayPwd extends Component {
    formRef = React.createRef()
	state = {
    };
    componentDidMount(){
    }
	submitPwd = async () => {
		const values = await this.formRef.current.validateFields();
		API.GET('/sys/v1/operator/pwd/reset',values).then(res=>{
			if(res.code=='000000'){

			}else{
				message.error(res.msg)
			}
		})
	}
	cancelPwd = () => {
		this.setState({
			pwdVisible:false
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
            <Card title="修改密码">
                <Form {...layouts} name="basic" ref={this.formRef} className="common_formStyle">
                    <Row>
                        <Col span={24}>
                            <Form.Item label="原密码：" name="oldPwd" rules={[{required: true,message: '请输入'}]}>
                                <Input.Password/>
                            </Form.Item>
                        </Col>
                    </Row>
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
                        <Col>
                            <Button className="defaultBtn" onClick={this.cancelPwd}>取消</Button>
                            <Button className="goldBtn" onClick={this.submitPwd}>确定</Button>
                        </Col>
                    </Row>
                </Form>
            </Card>
		);
  	}
}
