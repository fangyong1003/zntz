import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Select, DatePicker, Space, Card } from 'antd';
import * as API from '@api/index'
import '@assets/css/statementList.scss'
const { Option } = Select;
export default class StatementList extends Component {
    state = {
        list: [
            {
                title: '交易时间',
                dataIndex: 'transferDate',
                key: 'transferDate',
                width:150,
            },
            {
                title: '交易类型',
                dataIndex: 'typeStr',
                key: 'typeStr',
                width:150,
            },
            {
                title: '交易金额',
                dataIndex: 'loanAmount',
                key: 'loanAmount',
                width:150,
            },
            {
                title: '对方账户名',
                dataIndex: 'reAccountName',
                key: 'reAccountName',
                width:150,
            },
            {
                title: '对方账号',
                dataIndex: 'reAccount',
                key: 'reAccount',
                width:180,
            },
            {
                title: '摘要',
                dataIndex: 'remark',
                key: 'remark',
                width:180,
            },
            {
                title: '账户余额',
                dataIndex: 'balance',
                key: 'balance',
                width:180,
            },
        ],
        loading:false,
        bankAccountName:'',
        lsitData:[],
        total:0,
        pageNum:1,
        pageSize:10,
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
	getList = ()=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/account/dailyaccount`,{
            bankAccountName:this.state.bankAccountName,
            customerName:'',
		}).then(res=>{
            this.setState({
                loading:false,
            })
            if(res.code=='000000'){
                this.setState({
                    lsitData:res.data.list||[],
                })
			}else{
                this.setState({
                    lsitData:[],
                })
				message.error(res.msg)
			}
		})
    }
    search = () => {
        this.getList(1);
    }
    nameChange = event => {
        this.setState({
            bankAccountName:event.target.value,
        })
    }
	render(){
		return (
			<div className="StatementList">
                <Card bordered={false} hoverable={true} className="cardStyle">
                    <Row wrap={true}>
                        <Col span={24}>
                            <Form layout="inline" className="filterForm">
                                <Space>
                                    <Form.Item label="查询账户：">
                                        <Select defaultValue="lucy">
                                            <Option value="jack">Jack</Option>
                                            <Option value="lucy">Lucy</Option>
                                        </Select> 
                                    </Form.Item>
                                    <Form.Item label="交易类型：">
                                        <Select defaultValue="lucy">
                                            <Option value="jack">Jack</Option>
                                            <Option value="lucy">Lucy</Option>
                                        </Select> 
                                    </Form.Item>
                                    <Form.Item label="账户名称：">
                                        <Input placeholder="请输入账户名查询" value={this.state.bankAccountName} onChange={this.nameChange}/>
                                    </Form.Item>
                                    <Form.Item label="查询日期：" style={{width:'500px'}}>
                                        <DatePicker placeholder="开始日期"/>-<DatePicker placeholder="结束日期"/>
                                    </Form.Item>
                                    <Form.Item label="查询金额" style={{width:'500px'}}>
                                        <Input placeholder="请输入金额" value={this.state.bankAccountName}/>-
                                        <Input placeholder="请输入金额" value={this.state.bankAccountName}/>
                                    </Form.Item>
                                    <Button type="primary" onClick={this.search}>查询</Button>
                                </Space>
                            </Form>
                        </Col>
                    </Row>
                </Card>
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
