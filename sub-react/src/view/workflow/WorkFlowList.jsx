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
                    dataIndex: 'name',
                    key: 'name',
                    width:150,
                    render: text => <a>{text}</a>,
                },
                {
                    title: '流程名称',
                    dataIndex: 'age',
                    key: 'age',
                    width:150,
                },
                {
                    title: '流程类型',
                    dataIndex: 'address',
                    key: 'address',
                    width:150,
                },
                {
                    title: '创建人',
                    dataIndex: 'address',
                    key: 'address',
                    width:150,
                },
                {
                    title: '创建时间',
                    key: 'action',
                    width:150,
                    render: (text, record) => (
                    <Space size="middle">
                        <a>Invite {record.name}</a>
                    </Space>
                    ),
                },
                {
                    title: '流程状态',
                    key: 'action',
                    render: (text, record) => (
                    <Space size="middle">
                        <a>Invite {record.name}</a>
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
            title:'新增',
            loading:false,
            detailValue:'',
            formData:{},
            visible:false,
            data:[1,2.3,3]
        }
    }
	UNSAFE_componentWillMount(){
		this.getList();
    }
    
	getList = ()=>{
		API.POST('/risk/v1/approval/model/list',{
			pageNum:this.state.phones,
            pageSize:this.state.pageSize,
            companyId:'',
            status:'',
            type:'',
            name:'',
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    list:res.data.list,
                    loading:false,
                })
			}else{
				message.error(res.msg)
			}
		})
	}
	authShow = () => {
		this.setState({
			visibles:true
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
		alert('submit');
	}
	deleteItme = (id) => {

	}
	deleteCancel = () => {
		message.error('取消删除');
	}
	closeDialog = () => {
		this.setState({
		  	visible: false,
		});
		this.props.form.resetFields();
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
	handleSubmit = (e) => {
		e.preventDefault();
		this.props.form.validateFields((err, values) => {
			if (!err) {

			}
		});
	}
	render(){
		return (
			<div className="workflowList">
                <Modal title="工作流" visible={this.state.visibles} onOk={this.handleSubmits} onCancel={this.closeDialogs}>
                    <Form labelCol={{ span: 9 }} wrapperCol={{ span: 12 }} onSubmit={this.handleSubmits}>
                        <Row>
                            <Col>
                                <Form.Item label="名称">
                                    <Input placeholder="请输入工作流名称查询"/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <Form.Item label="流程类型：">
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
                                <Input placeholder="请输入工作流名称查询"/>
                            </Form.Item>
                        </Col>
                        <Col>
                            <Form.Item label="流程类型：">
                                <Select defaultValue="lucy" style={{ width: 120 }} onChange={this.handleChange}>
                                    <Option value="jack">Jack</Option>
                                    <Option value="lucy">Lucy</Option>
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
