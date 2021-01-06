import React, {Component} from 'react'
import {Row, Col, Select , Modal, Form, Input, Radio, Divider, Checkbox, Table, Button, message } from 'antd';
import { PlusOutlined, MinusOutlined } from '@ant-design/icons'
import * as API from '@api/index'
const { Option } = Select

export default class AddNewNode extends Component{
    formRef = React.createRef();
    state={
        visible:false,
        title:'新增节点',
        nodeOption:[],
        businessOption:[],
        roleList:[],
        authList:[],
        operaList:[],
        wfModelTaskList:{
            id:'',
            tempId:'',
            processId:'',
            name:'',
            executeType:'',
            sequenceNum:'',
            noticeUsers:'',
            businessCode:'',
            childrenProcessId:'',
            childrenProcessName:'',
            wfModelExecuteList:[{
                id:'',
                taskId:'',
                type:'',
                userType:'',
                userCompanyId:'',
                userCompanyName:'',
                userId:'',
                userName:'',
                userDeptId:'',
                userDeptName:'',
                userRoleId:'',
                userRoleName:'',
                allowForward:'',
                filingNotice:'',
                businessCode:'',
                wfModelExecutePermissionArray:'',
                wfModelExecuteInfoList:[{
                    id:'',
                    executeId:'',
                    dataType:'',
                    dataName:'',
                    dataRange:'',
                    required:'',
                }]
            }]
        },
    }
    UNSAFE_componentWillMount(){
    }
    componentDidMount(){
        this.props.onRef(this)
    }
	getbusinessCode = ()=>{
		API.GET(`/${API.ApiPath}/v1/approval/common/use/get/business/code`).then(res=>{
            if(res.code=='000000'){  
                this.setState({
                    businessOption:res.data||[],
                })
			}else{
				message.error(res.msg)
			}
		})
    }
    getOperaList = ()=>{
		API.POST(`/${API.ApiPath}/v1/approval/operator/role/list`,{
            roleId:''
        }).then(res=>{
            if(res.code=='000000'){  
                this.setState({
                    operaList:res.data||[],
                })
			}else{
				message.error(res.msg)
			}
		})
    }

    getAuthList = ()=>{
		API.POST(`/${API.ApiPath}/v1/approval/model/permission`,{
            status:1,
            companyId:JSON.parse(window.localStorage.getItem('user')).companyId,
            enablePaging:false,
        }).then(res=>{
            if(res.code=='000000'){  
                this.setState({
                    authList:res.data.list||[],
                })
			}else{
				message.error(res.msg)
			}
		})
    }
	getRoleList = ()=>{
		API.POST(`/${API.ApiPath}/v1/approval/role/list`,{
            status:0,
            companyId:JSON.parse(window.localStorage.getItem('user')).companyId,
            enablePaging:false,
        }).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    roleList:res.data||[],
                })
			}else{
				message.error(res.msg)
			}
		})
    }
	getModelType = ()=>{
		API.GET(`/${API.ApiPath}/v1/approval/model/node/type`).then(res=>{
            if(res.code=='000000'){  
                let objKeys = Object.keys(res.data);
                let newArr = [];
                (objKeys || []).map(item=>{
                    newArr.push({
                        label:res.data[item],
                        value:item,
                    })
                })
                this.setState({
                    nodeOption:newArr||[],
                })
			}else{
				message.error(res.msg)
			}
		})
    }
    openDialog = (type,row) => {
        this.getModelType();
        this.getbusinessCode()
        this.getRoleList();
        this.getAuthList();
        this.setState({
            visible:true,
            title:type==1?'新增节点':'编辑节点'
        });
    }
	handleSubmits = () => {
        
	}
	closeDialogs = () => {
		this.setState({
		  	visible: false,
		});
	}
    render(){
        return(
            <Modal title={this.state.title} visible={this.state.visible} onOk={this.handleSubmits} onCancel={this.closeDialogs} width={960}>
                <Form  ref={this.formRef} labelCol={{ span: 9 }} wrapperCol={{ span: 12 }} onFinish={this.handleSubmits}>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="节点名称：" name="wfModelTaskList.name" rules={[{ required: true, message: '不能为空!' }]}>
                                <Input placeholder="请输入节点名称" value={this.state.wfModelTaskList.name}/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="节点类型：" name="name" rules={[{ required: true, message: '不能为空!' }]}>
                                <Select>
                                    {
                                        this.state.nodeOption.map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                    }
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="业务编码：">
                                <Select>
                                    {
                                        this.state.businessOption.map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                                    }
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Divider/>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="企业名称：" name="name" rules={[{ required: true, message: '不能为空!' }]}>
                                <Select>
                                    {
                                        this.props.companyList.map(item=><Option value={item.id} key={item.id}>{item.name}</Option>)
                                    }
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="执行角色：" name="name" rules={[{ required: true, message: '不能为空!' }]}>
                                <Select>
                                    {
                                        this.props.companyList.map(item=><Option value={item.id} key={item.id}>{item.name}</Option>)
                                    }
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="name" rules={[{ required: true, message: '不能为空!' }]}>
                                <Select>
                                    {
                                        this.state.operaList.map(item=><Option value={item.id} key={item.id}>{item.name}</Option>)
                                    }
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="操作权限：" name="name" rules={[{ required: true, message: '不能为空!' }]}>
                                <Checkbox.Group>
                                    {
                                        this.state.authList.map(item=><Checkbox value={item.code} key={item.code}>{item.name}</Checkbox>)
                                    }
                                </Checkbox.Group>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="业务编码：">
                                <Select>
                                    {
                                        this.state.businessOption.map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                                    }
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="附属资料名称：">
                                <Input placeholder="请输入附属资料名称"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item>
                                <Checkbox>必填</Checkbox>
                                <Button size="small" shape="circle" icon={<PlusOutlined/>}/>
                                <Button size="small" shape="circle" icon={<MinusOutlined/>}/>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="''">
                                <Input/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item>
                                <Button size="small" shape="circle" icon={<PlusOutlined/>}/>
                                <Button size="small" shape="circle" icon={<MinusOutlined/>}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
        )
    }
}