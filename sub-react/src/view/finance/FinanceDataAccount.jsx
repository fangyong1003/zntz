import React, {Component} from 'react'
import {Row, Col, Table, Spin, Button, Form, Input, Card, Pagination, DatePicker } from 'antd';
import moment from 'moment';
import { tableStyleFun, formatDate } from '@public/'
import { DonutChart } from 'bizcharts';
import * as API from '@api/index'
import '@assets/css/public.scss'
import '@assets/css/financeDataAccount.scss'
export default class FinanceDataAccount extends Component {
    state = {
        bankColumns:[
            {
                title: '银行名称',
                dataIndex: 'bankName',
                key: 'bankName',
                width:150,
            },
            {
                title: '总金额',
                dataIndex: 'balance',
                key: 'balance',
                width:150,
            },
        ],
        curColumns:[
            {
                title: '单位名称',
                dataIndex: 'customerName',
                key: 'customerName',
                width:150,
            },
            {
                title: '账户余额',
                dataIndex: 'balance',
                key: 'balance',
                width:150,
            },
        ],
        list: [
            {
                title: '公司名称',
                dataIndex: 'customerName',
                key: 'customerName',
                width:150,
            },
            {
                title: '当日增加（元）',
                dataIndex: 'incomeTotalAmount',
                key: 'incomeTotalAmount',
                width:150,
            },
            {
                title: '当日减少（元）',
                dataIndex: 'expendTotalAmount',
                key: 'expendTotalAmount',
                width:150,
            },
            {
                title: '余额（元）',
                dataIndex: 'balance',
                key: 'balance',
                width:150,
            },
        ],
        loading:false,
        listData:[],
        curListData:[],
        bankListData:[],
        listData:[],
        pageNum:1,
        pageSize:10,
        total:0,
        dateValue:'',
    }
	UNSAFE_componentWillMount(){
        this.setState({
            dateValue: formatDate(new Date().getTime())
        },()=>this.getList())
    }
    pageChange = page => {
        this.setState({
            pageNum:page,
        },()=>this.getList());
    }
    dateChange = async value => {
        this.setState({
            dateValue: moment(value).format('YYYY-MM-DD'),
            pageNum:1,
        },()=>this.getList())
    }
	getList = () => {
        if(this.state.dateValue==''||this.state.dateValue==undefined) return
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/statistics/list`,{
            searchTime:this.state.dateValue,
            pageNum:this.state.pageNum,
            pageSize:this.state.pageSize,
		}).then(res=>{
            this.setState({
                loading:false,
            })
            if(res.code=='000000'){
                this.setState({
                    listData:res.data.list || [],
                    total:res.data.total || 0
                })
			}else{
                this.setState({
                    listData:[],
                    total:0,
                })
			}
		})
    }
	getCurList = e => {
        if(this.state.dateValue==''||this.state.dateValue==undefined || e.target.dateValue==''||e.target.dateValue==undefined) return
		API.GET(`/${API.ApiPath}/v1/finance/statistics/cutomer/balance`,{
            searchTime:this.state.dateValue,
            amount:e.target.value,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    curListData:res.data.list || [],
                })
			}else{
                this.setState({
                    curListData:[],
                })
			}
		})
    }
	getBankList = e => {
        if(this.state.dateValue==''||this.state.dateValue==undefined || e.target.dateValue==''||e.target.dateValue==undefined) return
		API.GET(`/${API.ApiPath}/v1/finance/statistics/bank/balance`,{
            searchTime:this.state.dateValue,
            amount:e.target.value,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    bankListData:res.data.list || [],
                })
			}else{
                this.setState({
                    bankListData:[],
                })
			}
		})
    }
    exportExcel = () => {
		API.downLoad(`/${API.ApiPath}/v1/finance/statistics/list/export`,{searchTime:this.state.dateValue})
    }
	render(){
        const data = [
        {
          type: '分类一',
          value: 27,
        },
        {
          type: '分类二',
          value: 25,
        },
        {
          type: '分类三',
          value: 18,
        },
        {
          type: '分类四',
          value: 15,
        },
        {
          type: '分类五',
          value: 10,
        },
        {
          type: '其它',
          value: 5,
        },
      ];
		return (
			<div className="financeDataAccount">
                <Card bordered={false} hoverable={true} style={{marginBottom:'20px'}} className="common_cardStyle">
                    <Row>
                        <Form layout="inline">
                            <Col>
                                <Form.Item>
                                    <DatePicker placeholder="请选择日期" format="YYYY-MM-DD" onChange={this.dateChange} defaultValue={moment(new Date(),'YYYY-MM-DD')}/>
                                </Form.Item>
                            </Col>
                            <Col>
                                <Button className="goldBorderBtn" onClick={this.exportExcel}>导出</Button>
                            </Col>
                        </Form>
                    </Row>
                </Card>
				<Row style={{marginBottom:20}}>
                    <Col span={24}>
                        <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                            <Table rowKey={e => e.id} className="common_table" columns={this.state.list} dataSource={this.state.listData} pagination={false} rowClassName={(record, index) => tableStyleFun(index)}/>
                        </Spin>
                    </Col>
				</Row>
				<Row style={{textAlign:'right'}}>
                    <Col span={24}>
                        <Pagination showTotal={total=>`共${total}条`} hideOnSinglePage={true} current={this.state.pageNum} total={this.state.total} pageSize={this.state.pageSize} showSizeChanger={false} onChange={this.pageChange}/>                    
                    </Col>
				</Row>
                <Row>
                    <Col span={12}>
                        <Row>
                            <Col>
                                <Form className="searchForm">
                                    <Col>
                                        <Form.Item label="设置筛选金额：">
                                            <Input suffix="万元" onChange={this.getCurList}/>
                                        </Form.Item>
                                    </Col>
                                </Form>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <Card title="活期存款单位分布图" style={{ width: '100%' }} className="datacount_card">
                                    <Row>
                                        <Col span={14}>
                                            <Table rowKey={e => e.id} className="common_table" columns={this.state.curColumns} dataSource={this.state.curListData} pagination={false} rowClassName={(record, index) => tableStyleFun(index)}/>
                                        </Col>
                                        <Col span={10}>
                                            <DonutChart width={220} height={220} data={data} radius={0.8} angleField='value' colorField='type'/>
                                        </Col>
                                    </Row>
                                </Card>
                            </Col>
                        </Row>
                    </Col>
                    <Col span={12}>
                        <Row>
                            <Col>
                                <Form className="searchForm">
                                    <Col>
                                        <Form.Item label="设置筛选金额：">
                                            <Input suffix="万元" onChange={this.getBankList}/>
                                        </Form.Item>
                                    </Col>
                                </Form>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <Card title="活期存款银行分布图" style={{ width: '100%' }} className="datacount_card">
                                    <Row>
                                        <Col span={14}>
                                            <Table rowKey={e => e.id} className="common_table" columns={this.state.bankColumns} dataSource={this.state.bankListData} pagination={false} rowClassName={(record, index) => tableStyleFun(index)}/>
                                        </Col>
                                        <Col span={10}>
                                            <DonutChart width={220} height={220} data={data} radius={0.8} angleField='value' colorField='type'/>
                                        </Col>
                                    </Row>
                                </Card>
                            </Col>
                        </Row>
                    </Col>
                </Row>
			</div>
		)
    }
}
