import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card } from 'antd';
import { tableStyleFun } from '@public/'
import * as API from '@api/index'
export default class AccountList extends Component {
    state = {
        list: [
            {
                title: '银行账号',
                dataIndex: 'bankAccountNo',
                key: 'bankAccountNo',
                width:150,
            },
            {
                title: '账户名称',
                dataIndex: 'bankAccountName',
                key: 'bankAccountName',
                width:150,
            },
            {
                title: '开户行',
                dataIndex: 'bankName',
                key: 'bankName',
                width:150,
            },
            {
                title: '账户类型',
                dataIndex: 'typeStr',
                key: 'typeStr',
                width:150,
            },
            {
                title: '当前余额（元）',
                dataIndex: 'bankBal',
                key: 'bankBal',
                width:180,
            },
        ],
        loading:false,
        bankAccountName:'',
        listData:[],
        total:0,
        pageNum:1,
        pageSize:10,
    }
	UNSAFE_componentWillMount(){
        this.getList(1);
    }
	getList = (page)=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/account/balance`,{
			pageNum:page || 1,
            pageSize:this.state.pageSize,
            bankAccountName:this.state.bankAccountName,
            customerName:'',
		}).then(res=>{
            this.setState({
                loading:false,
            })
            if(res.code=='000000'){
                this.setState({
                    listData:res.data.list||[],
                    total:res.data.total || 0,
                    pageNum:page || 1
                })
			}else{
                this.setState({
                    listData:[],
                    total:0,
                })
				message.error(res.msg)
			}
		})
    }
    search = () => {
        this.getList(1);
    }
    pageChange = page => {
        this.setState({
            pageNum:page,
        })
        this.getList(page);
    }
	render(){
		return (
			<div>
                <Card bordered={false} hoverable={true} style={{marginBottom:'20px'}} className="common_cardStyle">
                    <Row>
                        <Form layout="inline" name="searchform">
                            <Col>
                                <Form.Item label="名称" name="name">
                                    <Input placeholder="请输入客户名称查询"/>
                                </Form.Item>
                            </Col>
                            <Col>
                                <Form.Item label="账户类型：" name="type">
                                    <Select allowClear={true}>
                                        <Option value="">全部</Option>
                                        <Option value={0}>收入</Option>
                                        <Option value={1}>支出</Option>
                                    </Select> 
                                </Form.Item>
                            </Col>
                            <Col>
                                <Button onClick={this.search} className="goldBtn">查询</Button>
                            </Col>
                        </Form>
                    </Row>
                </Card>
				<Row style={{marginBottom:20}}>
                    <Col span={24}>
                        <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                            <Table className="common_table" columns={this.state.list} dataSource={this.state.listData} pagination={false} scroll={{ x: 1500 }} rowClassName={(record, index) => tableStyleFun(index)}/>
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
