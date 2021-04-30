import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Tabs, Modal } from 'antd';
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx'
import FinanceDetail from '@view/finance/FinanceDetail.jsx'
import WarrentDetail from '@view/warrant/WarrentDetail.jsx'
import MortgageDetail from '@view/warrant/MortgageDetail.jsx'
import PledgeDetail from '@view/warrant/PledgeDetail.jsx'
import ReliveDetail from '@view/warrant/ReliveDetail.jsx'
import Records from '@/components/workFlow/Records.jsx'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { tableStyleFun, formatDate } from '@public/'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { TabPane } = Tabs;
class FinanceVerify extends Component {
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
                dataIndex: 'incomeAccountNo',
                key: 'incomeAccountNo',
                width:180,
                render:(text,record,index)=><div>
                    {
                        (record.detailList||[]).map(item=><div>{item.incomeAccountNo}</div>)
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
                fixed: 'right',
                render:(text,record,index)=><>
                {
                    this.state.keyStatus==0&&ishasBtn(this.props.location.state,'审批')?<Button type="link" className="goldLink" size="small" onClick={()=>this.toVerify(record)}>审批</Button>:null
                }
                {
                    ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>:null
                }
                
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
        detailMsg:'',
        warrantVisible:false,
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
    lookWarrentDetail = record =>{
		API.POST(`/${API.ApiPath}/v1/warrant/detail`,{warrantNo:record.warrantNo}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    detailMsg:res.data,
                })
			}else{
                message.error(res.msg);
                this.setState({
                    detailMsg:'',
                })
			}
		})
        this.setState({
            warrentVisible:true,
        })
    }
    closeWarrant = () => {
        this.setState({
            warrentVisible:false,
        })
    }
	getList = () =>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/expense/approval/list`,{
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            searchName:this.state.searchFormValue.searchName,
            status:this.state.keyStatus
		}).then(res=>{
            this.setState({
                loading:false,
            })
            if(res.code=='000000'){
                this.setState({
                    listData:res.data.list||[],
                    total:res.data.total || 0,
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
        this.$Records.getList(record.processId);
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
        this.$Recordss.getList(record.processId);
        this.setState({
            rowData:record,
            showToggle:3,
        })
        this.$WorkflowVerify.getWorkflowData(record);
        API.GET(`/${API.ApiPath}/v1/finance/expense/view/no`,{financeExpenseNo:record.expenseNo}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    detail:res.data
                })
            }else{
                message.error(res.msg)
            }
        })
    }
    submitVerify = async () => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.financeExpenseId = this.state.rowData.id;
		API.POST(`/${API.ApiPath}/v1/finance/expense/approval`,verifyData).then(res=>{
            if(res.code=='000000'){
                this.getList();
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
        const values = await this.searchFormRef.current.getFieldsValue()
        this.setState({
            searchFormValue:values,
            pageNum:1,
        },()=>this.getList())
    }
    pageChange = page => {
        this.setState({
            pageNum:page,
        },()=>this.getList())
    }
    reset = () => {
        let clearForm = {
            searchName:'',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    closeDetail = () => {
        this.setState({
            showToggle:1,
        })
    }
    tabCallBack = async key => {
        let clearForm = {
            searchName:'',
        }
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
            keyStatus:key,
        },()=>this.getList())
        await this.searchFormRef.current.resetFields();
    }
	render(){
		return (
			<div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Tabs defaultActiveKey="0" onChange={this.tabCallBack} className="common_tab_card">
                        <TabPane tab="待处理" key="0">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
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
                                            <Button onClick={this.reset} className="defaultBtn">重置</Button>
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
                        </TabPane>
                        <TabPane tab="已处理" key="1">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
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
                                            <Button onClick={this.reset} className="defaultBtn">重置</Button>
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
                        </TabPane>
                    </Tabs>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==2?'':'none'}`}}>
                    <p className="fullScreenTitle">查看</p>
                    <FinanceDetail detailMsg={this.state.detail} warrantFun={this.lookWarrentDetail}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closeDetail}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <Records onRef={ref => this.$Records=ref}/>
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
                    <Records onRef={ref => this.$Recordss=ref}/>
                </div><Modal title="查看担保品" forceRender visible={this.state.visibles} style={{minWidth:'960px'}} onCancel={this.closeRecords}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeRecords}>关 闭</Button>,
                    ]}>
                    {
                        (this.state.warrantList||[]).map(element=><p><a className="goldLink">{element.warrantNo}</a></p>)
                    }
                </Modal>
                <Modal title="担保品详情" forceRender visible={this.state.warrentVisible} style={{minWidth:'960px'}} onCancel={this.closeWarrant}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeWarrant}>关 闭</Button>,
                    ]}>
                    {/* 抵押 */}
                    {
                        this.state.detailMsg.type=='MORTGAGE'?<MortgageDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {/* 质押 */}
                    {
                        this.state.detailMsg.type=='PLEDGE'?<PledgeDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {/* 保证 */}
                    {
                        this.state.detailMsg.type=='WARRANT'?<WarrentDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {/* 解除查看 */}
                    {
                        this.state.detailMsg.relieveDetail?<ReliveDetail detailMsg={this.state.detailMsg}/>:null
                    }
                </Modal>
            </div>
		)
    }
}
export default withRouter(FinanceVerify)
