import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Select , Modal, Form, Input, Space, Pagination } from 'antd';
import * as API from '@api/index'
import '@assets/css/workflowlist.scss';
const { Option } = Select
export default class WorkFlowList extends Component {
    state = {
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
        visibles:false,
        status:'',
        type:'',
        name:'',
        pageNum:1,
        pageSize:10,
        typeOption:[],
        stausOption:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'新增',
                value:0,
            },{
                label:'启用审核中',
                value:1,
            },{
                label:'启用',
                value:2,
            },{
                label:'禁用审核中',
                value:3,
            },{
                label:'禁用',
                value:4,
            }
        ],
        lsitData:[],
        total:0,
    }
	UNSAFE_componentWillMount(){
        this.getList();
        this.getTypeList();
    }
	getTypeList = ()=>{
		API.GET(`/${API.ApiPath}/v1/approval/model/type`).then(res=>{
            if(res.code=='000000'){
                let objKeys = Object.keys(res.data);
                let newArr = [{
                    lable:'全部',
                    value:'',
                }];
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
                    total:res.data.totalCount || 0,
                    loading:false,
                })
			}else{
				message.error(res.msg)
			}
		})
    }
    search = () => {
        this.setState({
            pageNum:1,
        })
        this.getList();
    }
    pageChange = page => {
        this.setState({
            pageNum:page,
        })
        this.getList();
    }
    handleChange = () => {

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
	addItem = type => {
        console.log(type)
		if(type===1){
			this.setState({
				visibles: true,
		  });
		}else if(type===2){
			this.setState({
				visibles: true,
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
                                    <Select defaultValue="lucy" onChange={this.handleChange}>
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
                                <Select defaultValue="全部" onChange={this.handleChange} value={this.state.type}>
                                    {typeOptions}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col>
                            <Form.Item label="状态：">
                                <Select defaultValue="全部" onChange={this.handleChange} value={this.state.state}>
                                    {
                                        this.state.stausOption.map(item=>{
                                            return(<Option value={item.value} key={item.value}>{item.label}</Option>)
                                        })
                                    }
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col>
                            <Button type="primary" onClick={this.search}>查询</Button>
                        </Col>
                        <Col>
                            <Button type="primary" onClick={()=>{this.addItem(1)}}>新增</Button>
                        </Col>
                    </Form>
                </Row>
				<Row style={{marginBottom:20}}>
                    <Col span={24}>
                        <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                            <Table columns={this.state.list} dataSource={this.state.lsitData} pagination={false}/>
                        </Spin>
                    </Col>
				</Row>
				<Row style={{textAlign:'right'}}>
                    <Col span={24}>
                        <Pagination showTotal={total=>`共${total}条`} hideOnSinglePage={true} current={this.state.pageNum} total={this.state.total} pageSize={this.state.pageSize} showSizeChanger={false} onChange={this.pageChange}/>                    
                    </Col>
				</Row>
			</div>
		)
    }
}
