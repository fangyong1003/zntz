import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Select, DatePicker, Card, Pagination } from 'antd';
import * as API from '@api/index'
import { tableStyleFun } from '@public/'
import '@assets/css/statementList.scss'
const { Option } = Select;
export default class StatementList extends Component {
    formRef = React.createRef()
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
        listData:[],
        total:0,
        pageNum:1,
        pageSize:10,
        accountOption:[],
        formValue:{
            accountId:'',
            beginDate:'',
            endDate:'',
            type:'',
            upAmount:'',
            lowAmount:'',
            accountName:'',
        },
    }
    UNSAFE_componentWillMount(){
        this.getAccountOption();
    }
	getList = ()=> {
        if(this.state.formValue.accountId==''||this.state.formValue.accountId==undefined){
            message.warning('查询账户不能为空')
            return
        }
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/account/dailyaccount`,{
            accountId:this.state.formValue.accountId,
            beginDate:this.state.formValue.beginDate,
            endDate:this.state.formValue.endDate,
            type:this.state.formValue.type,
            upAmount:this.state.formValue.upAmount,
            lowAmount:this.state.formValue.lowAmount,
            pageNum:this.state.pageNum,
            pageSize:this.state.pageSize,
            accountName:this.state.formValue.accountName 
		}).then(res=>{
            this.setState({
                loading:false,
            })
            if(res.code=='000000'){
                this.setState({
                    listData:res.data.list || [],
                    total:res.data.total || 0,
                })
			}else{
                this.setState({
                    listData:[],
                })
				message.error(res.msg)
			}
		})
    }
	getAccountOption = ()=>{
		API.GET(`/${API.ApiPath}/v1/finance/account/all`).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    accountOption:res.data.list||[],
                })
			}else{
                this.setState({
                    accountOption:[],
                })
				message.error(res.msg)
			}
		})
    }
    search = async () => {
        const values = await this.formRef.current.getFieldsValue();
        this.state.formValue.accountId = values.accountId;
        this.state.formValue.type = values.type;
        this.state.formValue.accountName = values.accountName;
        this.setState({
            formValue:this.state.formValue,
            pageNum:1,
        },()=>this.getList())
    }
    beginChange = (valueObj,value) => {
        let newValue = this.state.formValue;
        newValue.beginDate = value;
        this.setState({
            formValue:newValue,
        })
    }
    endChange = (valueObj,value) => {
        let newValue = this.state.formValue;
        newValue.endDate = value;
        this.setState({
            formValue:newValue,
        })
    }
    lowAmountChange = e => {
        let newValue = this.state.formValue;
        newValue.lowAmount = e.target.value;
        this.setState({
            formValue:newValue,
        })
    }
    upAmountChange = e => {
        let newValue = this.state.formValue;
        newValue.upAmount = e.target.value;
        this.setState({
            formValue:newValue,
        })
    }
    pageChange = page => {
        this.setState({
            pageNum:page,
        },()=> this.getList())
    }
	render(){
		return (
			<div className="StatementList">
                <Card bordered={false}  className="common_cardStyle">
                    <Row>
                        <Form ref={this.formRef} layout="inline" name="formValue" onFinish={this.search}>
                            <Col>
                                <Form.Item label="查询账户：" name="accountId">
                                    <Select allowClear={true}>
                                        {
                                            this.state.accountOption.map(item=><Option value={item.id} key={item.id}>{`${item.bankName}-${item.bankAccountNo}`}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col>
                                <Form.Item label="交易类型：" name="type">
                                    <Select allowClear={true}>
                                        <Option value="">全部</Option>
                                        <Option value={0}>收入</Option>
                                        <Option value={1}>支出</Option>
                                    </Select> 
                                </Form.Item>
                            </Col>
                            <Col>
                                <Form.Item label="账户名称：" name='accountName'>
                                    <Input placeholder="请输入账户名查询" />
                                </Form.Item>
                            </Col>
                            <Col className="marginTopScope">
                                <Form.Item label="查询日期：">
                                    <Form.Item style={{display:"inline-block"}}>
                                        <DatePicker placeholder="开始日期" format="YYYY-MM-DD" onChange={this.beginChange}/>
                                    </Form.Item>
                                    <span style={{lineHeight:'40px',margin:'0 10px 0 -6px'}}>-</span>
                                    <Form.Item style={{display:"inline-block"}}>
                                        <DatePicker placeholder="结束日期" format="YYYY-MM-DD" onChange={this.endChange}/>
                                    </Form.Item>
                                </Form.Item>
                            </Col>
                            <Col style={{marginTop:'20px'}}>
                                <Form.Item label="查询金额">
                                    <Form.Item style={{display:"inline-block"}}>
                                        <Input placeholder="请输入金额" onChange={this.lowAmountChange}/>
                                    </Form.Item>
                                    <span style={{lineHeight:'40px',margin:'0 10px 0 -6px'}}>-</span>
                                    <Form.Item style={{display:"inline-block"}}>
                                        <Input placeholder="请输入金额" onChange={this.upAmountChange}/>
                                    </Form.Item>
                                </Form.Item>
                            </Col>
                            <Col style={{marginTop:'20px'}}>
                                <Button onClick={this.search} className="goldBtn">查询</Button>
                            </Col>
                        </Form>
                    </Row>
                </Card>
                <Row style={{marginBottom:20,padding:'0 20px'}}>
                    <Col span={24}>
                        <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                            <Table rowKey={e => e.id} className="common_table" columns={this.state.list} dataSource={this.state.listData} pagination={false} scroll={{ x: 1500 }} rowClassName={(record, index) => tableStyleFun(index)}/>
                        </Spin>
                    </Col>
				</Row>
				<Row style={{textAlign:'right',padding:'0 20px'}}>
                    <Col span={24}>
                        <Pagination showTotal={total=>`共${total}条`} defaultCurrent={1} current={this.state.pageNum} total={this.state.total} pageSize={this.state.pageSize} showSizeChanger={false} onChange={this.pageChange}/>
                    </Col>
				</Row>
			</div>
		)
    }
}
