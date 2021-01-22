import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Select, Tabs } from 'antd';
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx'
import FinanceDetail from '@view/finance/FinanceDetail.jsx'
import WorkFlowRd from '@/components/workFlow/workFlowRecord.jsx'
import { tableStyleFun, formatDate } from '@public/'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { Option } = Select;
const { TabPane } = Tabs;
export default class FinanceList extends Component {
    searchFormRef = React.createRef()
    state = {
        list: [
            {
                title: '编号',
                dataIndex: 'expenseNo',
                key: 'expenseNo',
                width:150,
            },
            {
                title: '标题',
                dataIndex: 'title',
                key: 'title',
                width:220,
            },
            {
                title: '收款单位',
                dataIndex: 'bankAccountName',
                key: 'bankAccountName',
                width:150,
                render:(text,record,index)=><div>
                    {
                        (record.detailList||[]).map(item=><div>{item.incomeCustomerName}</div>)
                    }
                </div>
            },
            {
                title: '用款金额（元）',
                dataIndex: 'totalAmount',
                key: 'totalAmount',
                width:150,
                render:(text,record,index)=><div>
                    {
                        (record.detailList||[]).map(item=><div>{item.amount}</div>)
                    }
                </div>
            },
            {
                title: '账号',
                dataIndex: 'bankAccountNo',
                key: 'bankAccountNo',
                width:180,
                render:(text,record,index)=><div>
                    {
                        (record.detailList||[]).map(item=><div>{item.incomeCustomerBankCardNo}</div>)
                    }
                </div>
            },
            {
                title: '用款日期',
                dataIndex: 'paymentTime',
                key: 'paymentTime',
                width:180,
                render:(text,record,index)=>formatDate(text)
            },
            {
                title: '状态',
                dataIndex: 'statusStr',
                key: 'statusStr',
                width:100,
            },
            {
                title: '操作',
                width:100,
                render:(text,record,index)=><>
                {
                    this.state.keyStatus==0?<Button type="link" className="goldLink" size="small" onClick={()=>this.toVerify(record)}>审批</Button>:null
                }
                <Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>
                </>
            },
        ],
        loading:false,
        listData:[],
        total:0,
        pageNum:1,
        pageSize:10,
        searchFormValue:{
            searchName:'',
        },
        showToggle:1,
        rowData:'',
        detail:'',
        keyStatus:0,
    }
	UNSAFE_componentWillMount(){
        this.getList(1,0);
    }
	getList = (page,status)=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/expense/approval/list`,{
			pageNum:page || 1,
            pageSize:this.state.pageSize,
            searchName:this.state.searchFormValue.searchName,
            status:status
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
    lookDetail = record =>{
        API.GET(`/${API.ApiPath}/v1/finance/expense/view/no`,{financeExpenseNo:record.expenseNo}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    detail:res.data
                })
            }else{
                message.error(res.msg)
            }
            })
        this.setState({
            showToggle:2,
            rowData:record,
        })
    }
    toVerify = record => {
        this.setState({
            rowData:record,
            showToggle:3,
        })
        this.$WorkflowVerify.getWorkflowData(record);
    }
    submitVerify = async () => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.financeExpenseId = this.state.rowData.id;
		API.POST(`/${API.ApiPath}/v1/finance/expense/approval`,verifyData).then(res=>{
            if(res.code=='000000'){
                this.getList(1);
                this.setState({
                    showToggle:1,
                    pageNum:1,
                })
				message.success(res.msg)
			}else{
				message.error(res.msg)
			}
		})
    }
    closeVerify = () => {
        this.setState({
            showToggle:1,
        })
    }
    search = async () => {
        const values = await this.searchFormRef.current.getFieldsValue('searchform')
        this.setState({
            searchFormValue:values,
        })
        this.getList(1,0);
    }
    pageChange = page => {
        this.setState({
            pageNum:page,
        })
        this.getList(page,0);
    }
    reset = () => {
        let clearForm = {
            searchName:'',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,

        })
        this.getList(1,this.state.keyStatus);
    }
    closeDetail = () => {
        this.setState({
            showToggle:1,
        })
    }
    tabCallBack = async key => {
        this.setState({
            pageNum:1,
            keyStatus:key,
        })
        await this.searchFormRef.current.resetFields();
        this.getList(1,key)
    }
	render(){
		return (
			<div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Tabs defaultActiveKey="0" onChange={this.tabCallBack}>
                        <TabPane tab="待处理" key="0">
                            <Card bordered={false} hoverable={true} style={{marginBottom:'20px'}} className="common_cardStyle">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                        <Col>
                                            <Form.Item name="searchName">
                                                <Input placeholder="请输入编号/收款单位查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Button onClick={this.search} className="goldBtn">查询</Button>
                                        </Col>
                                        <Col>
                                            <Button onClick={this.reset} className="goldBtn">重置</Button>
                                        </Col>
                                        <Col>
                                            <Button className="goldBtn">导出</Button>
                                        </Col>
                                    </Form>
                                </Row>
                            </Card>
                            <Row style={{marginBottom:20}}>
                                <Col span={24}>
                                    <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                                        <Table rowKey={e => e.id} className="common_table" columns={this.state.list} dataSource={this.state.listData} pagination={false} scroll={{ x: 1500 }} rowClassName={(record, index) => tableStyleFun(index)}/>
                                    </Spin>
                                </Col>
                            </Row>
                            <Row style={{textAlign:'right'}}>
                                <Col span={24}>
                                    <Pagination showTotal={total=>`共${total}条`} hideOnSinglePage={true} current={this.state.pageNum} total={this.state.total} pageSize={this.state.pageSize} showSizeChanger={false} onChange={this.pageChange}/>                    
                                </Col>
                            </Row>
                        </TabPane>
                        <TabPane tab="已处理" key="1">
                            <Card bordered={false} hoverable={true} style={{marginBottom:'20px'}} className="common_cardStyle">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                        <Col>
                                            <Form.Item name="searchName">
                                                <Input placeholder="请输入编号/收款单位查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Button onClick={this.search} className="goldBtn">查询</Button>
                                        </Col>
                                        <Col>
                                            <Button onClick={this.reset} className="goldBtn">重置</Button>
                                        </Col>
                                        <Col>
                                            <Button className="goldBtn">导出</Button>
                                        </Col>
                                    </Form>
                                </Row>
                            </Card>
                            <Row style={{marginBottom:20}}>
                                <Col span={24}>
                                    <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                                        <Table rowKey={e => e.id} className="common_table" columns={this.state.list} dataSource={this.state.listData} pagination={false} scroll={{ x: 1500 }} rowClassName={(record, index) => tableStyleFun(index)}/>
                                    </Spin>
                                </Col>
                            </Row>
                            <Row style={{textAlign:'right'}}>
                                <Col span={24}>
                                    <Pagination showTotal={total=>`共${total}条`} hideOnSinglePage={true} current={this.state.pageNum} total={this.state.total} pageSize={this.state.pageSize} showSizeChanger={false} onChange={this.pageChange}/>                    
                                </Col>
                            </Row>
                        </TabPane>
                    </Tabs>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==2?'':'none'}`}}>
                    <p className="fullScreenTitle">查看</p>
                    <FinanceDetail detailMsg={this.state.detail}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closeDetail}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <WorkFlowRd processId={this.state.rowData.processId}/>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">审批</p>
                    <FinanceDetail detailMsg={this.state.detail}/>
                    <WorkflowVerify rowData={this.state.rowData} onRef={ref => this.$WorkflowVerify=ref}/>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.closeVerify}>取 消</Button>
                        <Button className="goldBtn" onClick={this.submitVerify}>确 认</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <WorkFlowRd processId={this.state.rowData.processId}/>
                </div>
            </div>
		)
    }
}
