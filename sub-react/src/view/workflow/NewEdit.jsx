import React, {Component} from 'react'
import {Row, Col, Select , Modal, Form, Input, Radio, Divider, Table, Button, message } from 'antd';
import * as API from '@api/index'
import AddNewNode from '@view/workflow/AddNewNode.jsx'
import NodeConfig from '@view/workflow/NodeConfig.jsx'
const { Option } = Select
export default class NewEdit extends Component{
    formRef = React.createRef()
    state={
        visible:false,
        title:'新增工作流',
        list: [
            {
                title: '节点名称',
                dataIndex: 'id',
                key: 'id',
                width:150,
            },
            {
                title: '节点类型',
                dataIndex: 'name',
                key: 'name',
                width:150,
            },
            {
                title: '执行角色',
                dataIndex: 'typeStr',
                key: 'typeStr',
                width:150,
            },
            {
                title: '执行人',
                dataIndex: 'userName',
                key: 'userName',
                width:150,
            },
			{
				title: '操作',
				dataIndex: '',
				key: '',
                width:150,
                render: (text,record,index) =>
                    (record.type!='START_NODE'&&record.type!='END_NODE')?
                    (
                        <span key={index}>
                            <Button type="link" size="small" onClick={()=>{this.$AddNewNode.openDialog(2)}}>编辑</Button>
                            <Button type="link" size="small" onClick={()=>{this.$NodeConfig.openConfig(record)}}>配置</Button>
                            <Button type="link" size="small">删除</Button>
                        </span>
                    )
                    :null
			},
        ],
        listData:[
            {
                name:'开始节点',
                type:'START_NODE',
                tempId:0,
                wfModelExecuteInfoList:[],
                wfModelTaskExitList:[]
            },
            {
                businessCode: "",
                childrenProcessId: "",
                childrenProcessName: "",
                executeType: "PERSONAL_APPROVAL",
                executeTypeStr: "个人审批",
                id: "1291",
                name: "技术审批",
                noticeUsers: "",
                processId: "207",
                sequenceNum: "1",
                tempId: "1291",
                type: "COMMON_NODE",
                typeStr: "普通节点",
            },
            { 
                name:'结束节点',
                type:'END_NODE',
                tempId:99,
                wfModelExecuteInfoList:[],
                wfModelTaskExitList:[]
            }
        ],
        companyList:[],
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    getChildNodeData = (childValue) => {
        console.log('来自addNewNode的数据',childValue);
    }
    getChildExitData = (childValue) => {
        console.log('来自NodeConfig的数据',childValue);
    }
    openDialog = (type,row) => {
        this.getcompanyList();
        if(type==2){
            this.getModelInfo(row);
        }
        this.setState({
            visible:true,
            title:type==1?'新增工作流':'编辑工作流'
        });
    }
    getcompanyList = () => {
		API.GET('/sys/v1/company/all').then(res=>{
            if(res.code=='000000'){
                this.setState({
                    companyList: res.data||[],
                });
			}else{
				message.error(res.msg)
			}
		})
    }
    getModelInfo = (row) => {
		API.GET(`/${API.ApiPath}/v1/approval/model/info`,{modelId:row.id}).then(res=>{
            if(res.code=='000000'){
			}else{
				message.error(res.msg)
			}
		})
    }
    handleSubmits = async () => {
        try{
            const values = await this.formRef.current.validateFields();
            console.log(values)
        }catch(errorInfo){
            console.log(errorInfo);
        }
	}
	closeDialogs = () => {
		this.setState({
		  	visible: false,
		});
	}
    render(){
        return(
            <div>
                <Modal title={this.state.title} forceRender visible={this.state.visible} onOk={this.handleSubmits} onCancel={this.closeDialogs} okTtype="primary" okText="确 定" cancelText="取 消" style={{minWidth:'960px'}}>
                    <Form ref={this.formRef} labelCol={{ span: 9 }} wrapperCol={{ span: 12 }} onSubmit={this.handleSubmits} initialValues={{noticeStatus:1}}>
                        <Row>
                            <Col span={12}>
                                <Form.Item label="企业名称：" name="companyId" rules={[{required: true,message: '请选择企业名称'}]}>
                                    <Select>
                                        {
                                            this.state.companyList.map(item=><Option value={item.id} key={item.id}>{item.name}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item label="流程名称：" name="name" rules={[{required: true,message: '请填写流程名称'}]}>
                                    <Input placeholder="请输入流程名称"/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={12}>
                                <Form.Item label="流程类型：" name="type" rules={[{required: true,message: '请选择流程类型'}]}>
                                    <Select>
                                        {
                                            this.props.typeOption.map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                            </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item label="流程结束通知所有人：" name="noticeStatus" rules={[{required: true,message: '请选择流程结束通知所有人'}]}>
                                    <Radio.Group >
                                        <Radio value={1}>是</Radio>
                                        <Radio value={2}>否</Radio>
                                    </Radio.Group>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Divider/>
                        <Row style={{marginBottom:20}}>
                            <Col span={24} style={{textAlign:'right'}}>
                                <Button onClick={()=>{this.$AddNewNode.openDialog(1)}}>新增节点</Button>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Table bordered={true} columns={this.state.list} dataSource={this.state.listData} pagination={false}/>
                            </Col>
                        </Row>
                    </Form>
                </Modal>                
                <AddNewNode onRef={(ref)=> {this.$AddNewNode=ref}} companyList={this.state.companyList} getChildValue={this.getChildNodeData}/>
                <NodeConfig onRef={(ref)=> {this.$NodeConfig=ref}} nodeDataCount={this.state.listData} getChildValue={this.getChildExitData}/>
            </div>
        )
    }
}