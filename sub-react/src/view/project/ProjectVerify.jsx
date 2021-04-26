import React, {Component} from 'react'
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, Tabs, message } from 'antd';
import VerifyDetail from '@view/project/VerifyDetail.jsx'
import FinishDetail from '@view/project/FinishDetail.jsx'
import RepayDetail from '@view/project/RepayDetail.jsx'
import ProjectDetail from '@view/project/ProjectDetail.jsx'
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx'
import Records from '@/components/workFlow/Records.jsx'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { tableStyleFun } from '@public/'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { TabPane } = Tabs;
class ProjectVerify extends Component {
    searchFormRef = React.createRef()
    state = {
        list: [
            {
                title: '项目编号',
                dataIndex: 'projectNo',
                key: 'projectNo',
                width:150,
            },
            {
                title: '项目名称',
                dataIndex: 'name',
                key: 'name',
                width:150,
            },
            {
                title: '类型',
                dataIndex: 'type',
                key: 'type',
                width:150,
                render:(text,record,index)=>this.formatterType(text)
            },
            {
                title: '融资金额/投资金额（元）',
                dataIndex: 'amount',
                key: 'amount',
                width:180,
            },
            {
                title: '融资期限/投资周期',
                dataIndex: 'termUnit',
                key: 'termUnit',
                width:180,
                render:(text,record,index)=><>{
                    `${record.termNum||''}${record.termUnit=='MONTH'?'月':''}`
                }</>
            },
            {
                title: '发起人',
                dataIndex: 'applyOperatorName',
                key: 'applyOperatorName',
                width:100,
            },
            {
                title: '接收时间',
                dataIndex: 'createTime',
                key: 'createTime',
                width:180,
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
                render:(text,record,index)=>
                    <div>
                            {/* ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>:null */}
                            <Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>
                            {
                                this.state.tabKey=='0'?
                                <Button type="link" className="goldLink" size="small" onClick={()=>this.toVerify(record)}>审批</Button>
                                :null
                            }
                        
                    </div>
            },
        ],
        loading:false,
        listData:[],
        total:0,
        pageNum:1,
        pageSize:10,
        searchFormValue:{
            name:'',
        },
        showToggle:1,
        rowData:'',
        tabKey:0,
        detailMsg:'',
        repayMsg:'',
        financeMsg:'',
        contractMsg:'',
        overMsg:'',
        parentState:'',
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
    componentDidMount(){
        this.setState({
            parentState:this.$ProjectDetail.state
        })
    }
    downRecord = () => {
        let params = new URLSearchParams();
            params.append("projectNo",this.state.rowData.projectNo);
            API.GET(`/${API.ApiPath}/v1/project/approval/report`,{
                projectNo: this.state.rowData.projectNo,
            }).then(res=>{
                if(res.code=='000000'){
                    window.location.href = res.data;
                }else{
                    message.error(res.msg);
                }
            })
    }
    downReport = () => {
        let params = new URLSearchParams();
        params.append("projectNo",this.state.rowData.projectNo);
        API.downLoad(`/${API.ApiPath}/v1/project/group/report/`,params)
    }
    changeTabState = val => {
        this.setState({
            parentState:{
                tabsVal:val
            }
        })
    }
    formatterType = str =>{
        switch(str){
            case 'EQUITY_KZZ':
                return '权益类-可转债'
            case 'EQUITY_KJZ':
                return '权益类-可交债'
            case 'EQUITY_GP':
                return '权益类-股票'
            case 'DEBT_HOUSE':
                return '债项类-房产类'
            case 'DEBT_NOT_HOUSE':
                return '债项类-非房产类'
            default:
                return ''
        }
    }
    toVerify = record =>{
        this.$Recordss.getList(record.processId);
        this.$WorkflowVerify.getWorkflowData(record);
        if(record.operationType=='ADD_UPDATE'){
            API.GET(`/${API.ApiPath}/v1/project/apply/view`,{
                projectApplyId: record.id,
            }).then(res=>{
                if(res.code=='000000'){
                    this.setState({
                        detailMsg:res.data
                    })
                }else{
                    this.setState({
                        detailMsg:''
                    })
                    message.error(res.msg);
                }
            })
        }else if(record.operationType=='OVER'){
            API.GET(`/${API.ApiPath}/v1/project/over/apply/view`,{
                projectApplyId: record.id,
            }).then(res=>{
                if(res.code=='000000'){
                    this.setState({
                        detailMsg:res.data
                    })
                }else{
                    this.setState({
                        detailMsg:''
                    })
                    message.error(res.msg);
                }
            })
        }else if(record.operationType=='REPAYMENT'){
            API.GET(`/${API.ApiPath}/v1/project/repayment/apply/view`,{
                projectApplyId: record.id,
            }).then(res=>{
                if(res.code=='000000'){
                    this.setState({
                        detailMsg:res.data
                    })
                }else{
                    this.setState({
                        detailMsg:''
                    })
                    message.error(res.msg);
                }
            })
        }
        this.setState({
            rowData:record,
            showToggle:3,
        })
    }
    submitVerify = async () => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.projectApplyId = this.state.rowData.id;
		API.POST(`/${API.ApiPath}/v1/project/approval`,verifyData).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    showToggle:1,
                    pageNum:1,
                },()=>this.getList())
				message.success(res.msg)
			}else{
				message.error(res.msg)
			}
		})
    }
	getList = ()=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/project/approval/list`,{
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            name:this.state.searchFormValue.name,
            projectApprovalTabTag:this.state.tabKey,
            enablePaging:true,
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
                message.error(res.msg);
                this.setState({
                    listData:[],
                    total:0,
                })
			}
		})
    }
    search = async () => {
        const values = await this.searchFormRef.current.getFieldsValue();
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
            name:'',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    lookDetail = record =>{
        this.getProjectDetail(record);
        this.getRepayDetail(record);
        this.getFinanceDetail(record);
        this.getContractDetail(record);
        this.setState({
            showToggle:2,
            rowData:record,
        })
    }  
    getProjectDetail = record => {//项目信息
		API.GET(`/${API.ApiPath}/v1/project/apply/view`,{
			projectApplyId:record.id,
		}).then(res=>{
            if(res.code=='000000'){
                this.$Records.getList(res.data.processId);
                this.setState({
                    detailMsg:res.data,
                })
			}else{
                this.setState({
                    detailMsg:'',
                })
			}
		})
    }
    getRepayDetail = record => {//还款信息
		API.GET(`/${API.ApiPath}/v1/project/repayment/view`,{
			projectNo:record.projectNo,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    repayMsg:res.data,
                })
			}else{
                this.setState({
                    repayMsg:[],
                })
			}
		})
    }
    getFinanceDetail = record => {//财务信息
		API.POST(`/${API.ApiPath}/v1/finance/expense/related/list`,{
            relatedType:'PROJECT',
			projectNo:record.projectNo,
            enablePaging:false,
            pageNum:0,
            pageSize:100,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    financeMsg:res.data,
                })
			}else{
                this.setState({
                    financeMsg:[],
                })
			}
		})
    }
    getContractDetail = record => {//合同信息
		API.GET(`/${API.ApiPath}/v1/contract/apply/listByProjectNo`,{
			projectNo:record.projectNo,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    contractMsg:res.data,
                })
			}else{
                this.setState({
                    contractMsg:[],
                })
			}
		})
    }
    getOverDetail = record => {//结束信息
		API.GET(`/${API.ApiPath}/v1/project/over/apply/view`,{
			projectApplyId:record.id,
		}).then(res=>{
            if(res.code=='000000'){
                this.$Records.getList(res.data.processId);
                this.setState({
                    overMsg:res.data,
                })
			}else{
                this.setState({
                    overMsg:[],
                })
			}
		})
    }
    cancelModal = () =>{
        this.setState({
            showToggle:1,
        })
    }
    tabCallBack = async key => {
        await this.searchFormRef.current.resetFields();
        this.setState({
            pageNum:1,
            total:0,
            listData:[],
            tabKey:key,
            pageNum:1,
        },()=>this.getList())
    }
	render(){
		return (
			<div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Tabs defaultActiveKey="0" onChange={this.tabCallBack} className="common_tab_card">
                        <TabPane tab="待处理" key="0">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search}>
                                        <Col>
                                            <Form.Item name="name">
                                                <Input placeholder="请输入项目名称查询"/>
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
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search}>
                                        <Col>
                                            <Form.Item name="name">
                                                <Input placeholder="请输入项目名称查询"/>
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
                    <ProjectDetail onRef={(ref)=>{this.$ProjectDetail=ref}} parentFun={this.changeTabState} detailMsg={this.state.detailMsg} repayMsg={this.state.repayMsg} financeMsg={this.state.financeMsg} contractMsg={this.state.contractMsg} overMsg={this.state.overMsg}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancelModal}>关 闭</Button>
                    </div>
                    {
                        this.state.parentState.tabsVal=='0'||this.state.parentState.tabsVal=='5'?<>
                            <p className="fullScreenTitle">
                                <span>审批记录</span>
                                    {
                                        this.state.tabKey=='1'&&this.state.rowData.applyStatus=='2'?
                                        <span style={{float:'right'}}>
                                            <a className="goldLink" onClick={this.downRecord}>下载</a>
                                            <a className="goldLink" onClick={this.downReport}>批单</a>
                                        </span>:null
                                    }
                            </p>
                            <Records onRef={ref => this.$Records=ref}/>
                        </>:null
                    }
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">审批</p>
                    {
                        this.state.rowData.operationType=='ADD_UPDATE'?<VerifyDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {
                        this.state.rowData.operationType=='OVER'?<FinishDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {
                        this.state.rowData.operationType=='REPAYMENT'?<RepayDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    <WorkflowVerify rowData={this.state.rowData} onRef={ref => this.$WorkflowVerify=ref}/>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>取 消</Button>
                        <Button className="goldBtn" onClick={this.submitVerify}>确 认</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <Records onRef={ref => this.$Recordss=ref}/>
                </div>
			</div>
		)
    }
}
export default withRouter(ProjectVerify)
