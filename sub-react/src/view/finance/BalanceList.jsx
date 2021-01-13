import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input } from 'antd';
import * as API from '@api/index'
export default class WorkFlowList extends Component {
    state = {
        list: [
            {
                title: '银行账号',
                dataIndex: 'id',
                key: 'id',
                width:150,
            },
            {
                title: '账户名称',
                dataIndex: 'name',
                key: 'name',
                width:150,
            },
            {
                title: '开户行',
                dataIndex: 'typeStr',
                key: 'typeStr',
                width:150,
            },
            {
                title: '账户类型',
                dataIndex: 'userName',
                key: 'userName',
                width:150,
            },
            {
                title: '当前余额（元）',
                dataIndex: 'createTime',
                key: 'createTime',
                width:180,
            },
        ],
        loading:false,
        name:'',
        lsitData:[],
    }
	UNSAFE_componentWillMount(){
        this.getList(1);
    }
	getList = (page)=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/approval/model/list`,{
			pageNum:page || 1,
            pageSize:this.state.pageSize,
            companyId:'',
            status:this.state.status,
            type:this.state.type,
            name:this.state.name,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    lsitData:res.data.list||[],
                    total:res.data.total || 0,
                    loading:false,
                    pageNum:page || 1
                })
			}else{
				message.error(res.msg)
			}
		})
    }
    search = () => {
        this.getList(1);
    }
    nameChange = event => {
        this.setState({
            name:event.target.value,
        })
    }
	render(){
		return (
			<div className="balanceList">
                <Row>
                    <Form layout="inline" className="filterForm">
                        <Col>
                            <Form.Item label="名称">
                                <Input placeholder="请输入工作流名称查询" value={this.state.name} onChange={this.nameChange}/>
                            </Form.Item>
                        </Col>
                        <Col>
                            <Button type="primary" onClick={this.search}>查询</Button>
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
			</div>
		)
    }
}
