import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Select , Modal, Form, Input, Space} from 'antd';
import * as API from '../../api/index'
import '../../assets/css/workflowlist.scss';
const { Option } = Select
export default class WorkFlowList extends Component {
    constructor(...props){
        super(...props)
        this.state={
            visibles:false,
            list: [
                {
                    title: '序号',
                    dataIndex: 'id',
                    key: 'id',
                    width:150,
                    render: text => <a>{text}</a>,
                },
                {
                    title: '流程名称',
                    dataIndex: 'name',
                    key: 'name',
                    width:150,
                },
                {
                    title: '流程类型',
                    dataIndex: 'type',
                    key: 'type',
                    width:150,
                },
                {
                    title: '创建人',
                    dataIndex: 'userName',
                    key: 'userName',
                    width:150,
                },
                {
                    title: '创建时间',
                    key: 'createTime',
                    width:150,
                    render: (text, record) => (
                    <Space size="middle">
                        <a>Invite {record.createTime}</a>
                    </Space>
                    ),
                },
                {
                    title: '流程状态',
                    key: 'status',
                    render: (text, record) => (
                    <Space size="middle">
                        <a>Invite {record.status}</a>
                    </Space>
                    ),
                },
                {
                    title: '更新时间',
                    key: 'action',
                    render: (text, record) => (
                    <Space size="middle">
                        <a>Invite {record.name}</a>
                    </Space>
                    ),
                },
            ],
            loading:false,
            detailValue:'',
            formData:{},
            visible:false,
            status:'',
            type:'',
            name:'',
            pageNum:1,
            pageSize:10,
            typeOption:[],

        }
    }
	UNSAFE_componentWillMount(){
        this.getList();
        this.getTypeList();
    }
	getTypeList = ()=>{
		API.POST(`/${API.ApiPath}/v1/approval/model/type`).then(res=>{
            if(res.code=='000000'){
                let objKeys = Object.keys(res.data);
                let newArr = [];
                (objKeys || []).map(item=>{
                    newArr.push({
                        lable:item[objKeys],
                        value:objKeys,
                    })
                })
                this.setState({
                    typeOption:newArr||[]
                })
			}else{
				message.error(res.msg)
			}
		})
	}
	getList = ()=>{
		API.POST(`/${API.ApiPath}/v1/approval/model/list`,{
			pageNum:this.state.pageNum,
            pageSize:this.state.pageSize,
            companyId:'',
            status:this.state.status,
            type:this.state.type,
            name:this.state.name,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    list:res.data.list||[],
                    loading:false,
                })
			}else{
				message.error(res.msg)
			}
		})
	}
    handleChange =() =>{

    }
	closeDialogs = () => {
		this.setState({
		  	visibles: false,
		});
	}
	handleSubmits = () => {
		this.props.form.validateFields((err, values) => {
			if (!err) {

			}
		});
	}
	addItem = (type,record) => {
		if(type===1){
			this.props.form.resetFields();
			this.setState({
				formatDate:'',
				detailValue:'',
				visible: true,
				title:'新增',
		  });
		}else if(type===2){
			this.setState({
				formatDate:record.planCompleteDate,
				detailValue:record,
				visible: true,
				title:'编辑',
		  });
		}
	}
	render(){
        const typeOptions = this.state.typeOption.map(element => {
            return(<Option value={element.value}>{element.label}</Option>)
        })
		return (
			<div className="workflowList">
                <Modal title="工作流" visible={this.state.visibles} onOk={this.handleSubmits} onCancel={this.closeDialogs}>
                    <Form labelCol={{ span: 9 }} wrapperCol={{ span: 12 }} onSubmit={this.handleSubmits}>
                        <Row>
                            <Col>
                                <Form.Item label="">
                                    <Input placeholder=""/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <Form.Item label="">
                                    <Select defaultValue="lucy" style={{ width: 120 }} onChange={this.handleChange}>
                                        <Option value="jack">Jack</Option>
                                        <Option value="lucy">Lucy</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                </Modal>
                <Row>
                    <Form layout="inline" className="filterForm">
                        <Col>
                            <Form.Item label="名称">
                                <Input placeholder="请输入工作流名称查询" value={this.state.name} onChange={this.naChange}/>
                            </Form.Item>
                        </Col>
                        <Col>
                            <Form.Item label="流程类型：">
                                <Select defaultValue="lucy" style={{ width: 120 }} onChange={this.handleChange}>
                                    {typeOptions}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col>
                            <Form.Item label="状态：">
                                <Select defaultValue="lucy" style={{ width: 120 }} onChange={this.handleChange}>
                                    <Option value="jack">Jack</Option>
                                    <Option value="lucy">Lucy</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col>
                            <Button type="primary" onClick={this.addItem}>查询</Button>
                        </Col>
                        <Col>
                            <Button type="primary" onClick={this.addItem}>新增</Button>
                        </Col>
                    </Form>
                </Row>
				<Row style={{marginBottom:20}}>
                    <Col span={24}>
                        <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                            <Table columns={this.state.list} dataSource={this.state.data}/>
                        </Spin>
                    </Col>
				</Row>
			</div>
		)
    }
}
