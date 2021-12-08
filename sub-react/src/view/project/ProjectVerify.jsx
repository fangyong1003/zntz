import React, {Component} from 'react'
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, Tabs, message, Upload, Select } from 'antd';
import VerifyDetail from '@view/project/VerifyDetail.jsx'
import FinishDetail from '@view/project/FinishDetail.jsx'
import RepayDetail from '@view/project/RepayDetail.jsx'
import ProjectDetail from '@view/project/ProjectDetail.jsx'
import ManageVerifyDetail from '@view/project/ManageVerifyDetail.jsx'
import CountVerifyDetail from '@view/project/CountVerifyDetail.jsx'
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx'
import Records from '@/components/workFlow/Records.jsx'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { tableStyleFun, dateTime } from '@public/'
import * as API from '@api/index'
import { UploadOutlined } from '@ant-design/icons';
import '@assets/css/public.scss'
import '@assets/css/projectApply.scss'
const { TabPane } = Tabs;
const { Option } = Select;
class ProjectVerify extends Component {
    searchFormRef = React.createRef()
    reportFormRef = React.createRef()
    permissionFormRef = React.createRef()
    state = {
        list: [
            {
                title: '项目编号',
                dataIndex: 'projectNo',
                key: 'projectNo',
                width:200,
            },
            {
                title: '项目名称',
                dataIndex: 'name',
                key: 'name',
                width:150,
            },
            {
                title: '金融业务分类',
                dataIndex: 'typeStr',
                key: 'typeStr',
                width:150,
            },
            {
                title: '二级细分业务',
                dataIndex: 'typeDetailStr',
                key: 'typeDetailStr',
                width:150,
            },
            {
                title: '金额（万元）',
                dataIndex: 'amount',
                key: 'amount',
                width:180,
            },
            {
                title: '期限',
                dataIndex: 'termStr',
                key: 'termStr',
                width:150,
            },
            {
                title: '发起人',
                dataIndex: 'applyOperatorName',
                key: 'applyOperatorName',
                width:100,
            },
            {
                title: '接收时间',
                dataIndex: 'taskStartTime',
                key: 'taskStartTime',
                width:180,
                render:(text,record,index)=>dateTime(record.taskStartTime)
            },
            {
                title: '审批类型',
                dataIndex: 'operationTypeStr',
                key: 'operationTypeStr',
                width:150,
            },
            {
                title: '操作',
                width:150,
                fixed: 'right',
                render:(text,record,index)=>
                    <div>
                            {
                                ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>:null
                            }
                            {
                                this.state.tabKey=='0'&&ishasBtn(this.props.location.state,'审批')?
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
            projectName:'',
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
        workflowData:'',
        countMsg:'',
        reportFileList:[],
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
    componentDidMount(){
        this.setState({
            parentState:this.$ProjectDetail.state
        })
    }
    lookModel = () => {
        let params = new URLSearchParams();
        params.append("projectApplyId",this.state.rowData.id);
        API.downLoad(`/${API.ApiPath}/v1/project/group/report/model`,params)
    }
    downRecord = () => {
        API.GET(`/${API.ApiPath}/v1/project/approval/report`,{
            projectNo: this.state.rowData.projectNo,
        }).then(res=>{
            if(res.code=='000000'){
                window.open(res.data);
            }else{
                message.error(res.msg);
            }
        })
    }
    downReport = () => {
        API.GET(`/${API.ApiPath}/v1/project/group/report`,{
            projectNo: this.state.rowData.projectNo,
        }).then(res=>{
            if(res.code=='000000'){
                window.open(res.data);
            }else{
                message.error(res.msg);
            }
        })
    }
    changeTabState = val => {
        this.setState({
            parentState:{
                tabsVal:val
            }
        },()=>{
            if(val==0){
                this.$Recordss.getList(this.state.detailMsg.processId);
            }else if(val==5){
                this.$Recordss.getList(this.state.overMsg.processId);
            }
        })
    }
    getWorkflow = record => {
         API.GET(`/${API.ApiPath}/v1/approval/common/use/apply/process`,{processId:record.processId}).then(res=>{
             if(res.code=='000000'){
                this.setState({
                    workflowData:res.data,
                },async ()=>{
                    if(res.data.businessCode=='GROUP_UP_APPROVAL'){//集团上报
                        await this.reportFormRef.current.resetFields();
                    }else if(res.data.businessCode=='SUMMARY_APPROVAL'){//表决汇总
                        await this.permissionFormRef.current.resetFields();
                    }
                })
                API.GET(`/${API.ApiPath}/v1/project/apply/review/result`,{projectApplyId:record.id}).then(res=>{
                   if(res.code=='000000'){
                       this.setState({
                           countMsg:res.data,
                       })
                   }else{
                       this.setState({
                           countMsg:'',
                       })
                       message.error(res.msg)
                   }
               })
             }else{
                 this.setState({
                     workflowData:'',
                 })
                 message.error(res.msg)
             }
         })
     }
    toVerify = async record =>{
        this.$Recordss.getList(record.processId);
        this.$WorkflowVerify.getWorkflowData(record);
        this.getWorkflow(record);
        if(record.operationType=='ADD_UPDATE'){
            this.getProjectDetail(record);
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
            reportFileList:[],
        })
    }
    submitVerify = async () => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.projectApplyId = this.state.rowData.id;
        if(this.state.workflowData.businessCode=='GROUP_UP_APPROVAL'){//集团上报
            var values;
            if(verifyData.operationType=='NOT_PASS'||verifyData.operationType=='GO_BACK'){//退回、不通过
                values = await this.reportFormRef.current.getFieldsValue();
            }else{
                values = await this.reportFormRef.current.validateFields();
            }
            let fileArr = [];
            (values.approvalGroupReport?values.approvalGroupReport.fileList:[]).forEach(element => {
                if(element&&element.response&&element.response.data&&element.response.data.url){
                    fileArr.push(element.response.data.url);
                }
            });
            verifyData.approvalGroupReport = fileArr.join(',');
        }else if(this.state.workflowData.businessCode=='SUMMARY_APPROVAL'){//表决汇总
            const values = await this.permissionFormRef.current.validateFields();
            verifyData.projectPermissionRange = values.projectPermissionRange;
        }
        let url = '';
        if(this.state.rowData.operationType=='REPAYMENT'){
            url = `/${API.ApiPath}/v1/project/repayment/approval`;
        }else if(this.state.rowData.operationType=='OVER'){
            url = `/${API.ApiPath}/v1/project/over/approval`;
        }else if(this.state.rowData.operationType=='ADD_UPDATE'){
            url = `/${API.ApiPath}/v1/project/approval`;
        }
		API.POST(url,verifyData).then(res=>{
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
		API.POST(`/${API.ApiPath}/v1/project/approval/query/list`,{
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            searchName:this.state.searchFormValue.name,
            projectApprovalTabTag:this.state.tabKey,
            enablePaging:true,
		}).then(res=>{
            this.setState({
                loading:false,
            })
            if(res.code=='000000'){
                this.setState({
                    listData:res.data?res.data.list:[],
                    total:res.data?res.data.total:0,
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
            projectName:'',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    lookDetail = record =>{
        this.$ProjectDetail.resetTabKey();
        this.getProjectDetail(record);
        this.getRepayDetail(record);
        this.getFinanceDetail(record);
        this.getContractDetail(record);
        this.getOverDetail(record);
        this.$Records.getList(record.processId);
        this.setState({
            showToggle:2,
            rowData:record,
        })
    }  
    getProjectDetail = record => {//项目信息
        let apiDetailPath;
        switch(record.typeDetail){
            case 'LSG_DEBT'://委托贷款、明股实债
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/debt`;
                break
            case 'LSG_CB'://可转债
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/securities/cb`;
                break
            case 'LSG_EB'://可交债
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/securities/eb`;
                break
            case 'GQ_DIRECT'://非上市股权直投
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/direct`;
                break
            case 'GQ_STOCK_INCREASE'://二级市场定增
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/stock/increase`;
                break
            case 'ZQ_STOCK_TRANS'://二级市场股票交易
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/stock/trans`;
                break
            case 'JJ_FUND'://证券投资基金
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/securities/fund`;
                break
        }
        API.GET(apiDetailPath,{projectApplyId:record.id}).then(async res=>{
            if(res.code=='000000'){
                this.setState({
                    detailMsg:res.data,
                })
            }else{
                message.error(res.msg);
            }
        })
    }
    getRepayDetail = record => {//还款信息
        let url,obj;
        url = `/${API.ApiPath}/v1/project/repayment/view`;
        obj = {
            projectNo:record.projectNo,
        }
		API.GET(url,obj).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    repayMsg:res.data||[],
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
			relatedInfoNo:record.projectNo,
            enablePaging:false,
            pageNum:0,
            pageSize:100,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    financeMsg:res.data?(res.data.list||[]):[],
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
                    contractMsg:res.data||[],
                })
			}else{
                this.setState({
                    contractMsg:[],
                })
			}
		})
    }
    getOverDetail = record => {//结束信息
        let url,obj;
        if(record.operationType=='OVER'){
            url = `/${API.ApiPath}/v1/project/over/apply/view`;
            obj = {
                projectApplyId:record.id,
            }
        }else{
            url = `/${API.ApiPath}/v1/project/over/view`;
            obj = {
                projectNo:record.projectNo,
            }
        }
		API.GET(url,obj).then(res=>{
            if(res.code=='000000'){
                this.$Records.getList(res.data.processId);
                this.setState({
                    overMsg:res.data||[],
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
        let clearForm = {
            projectName:'',
        }
        await this.searchFormRef.current.resetFields();
        this.setState({
            pageNum:1,
            total:0,
            listData:[],
            tabKey:key,
            pageNum:1,
            searchFormValue:clearForm,
        },()=>this.getList())
    }
    
	render(){
        const reportChange = info => {
            if(info.file.status === 'error'){
                message.error('上传失败')
                info.fileList.pop();
            }else if(info.file.status === 'done'){
                if(info.file.response.code!='000000'){
                    message.error(info.file.response.msg)
                    info.fileList.pop();
                }
            }
            this.setState({
                reportFileList:info.fileList,
            })
        }
        const handlePreview = async file => {
            window.open(file.response.data.url)
        };
		return (
			<div className="projectVerify">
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
                        this.state.rowData.operationType=='ADD_UPDATE'?
                        <>
                            {/* 董事长审批 */}
                            {
                                this.state.workflowData.businessCode=='CHAIRMAN_APPROVAL'?<ManageVerifyDetail detailMsg={this.state.detailMsg} countMsg={this.state.countMsg}/>:null
                            }
                            {/* 表决汇总 */}
                            {
                                this.state.workflowData.businessCode=='SUMMARY_APPROVAL'?<CountVerifyDetail detailMsg={this.state.detailMsg} countMsg={this.state.countMsg}/>:null
                            }
                            {
                                this.state.workflowData.businessCode!='CHAIRMAN_APPROVAL'&&this.state.workflowData.businessCode!='SUMMARY_APPROVAL'?<VerifyDetail detailMsg={this.state.detailMsg} parWorkflowData={this.state.workflowData}/>:null
                            }
                        </>
                        :null
                    }
                    {
                        this.state.rowData.operationType=='OVER'?<FinishDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {
                        this.state.rowData.operationType=='REPAYMENT'?<RepayDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {
                        this.state.workflowData.businessCode=='GROUP_UP_APPROVAL'?
                        <Form ref={this.reportFormRef} name="reportForm" className="common_formStyle accountForm" style={{marginTop:'20px'}}>
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="项目审批表：">
                                        <a className="goldLink" style={{lineHeight:'40px'}} onClick={this.lookModel}>下载</a>
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="项目审批表（签字版）：" name="approvalGroupReport" rules={[{ required: true, message: '不能为空' }]}>
                                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.reportFileList} onChange={reportChange} onPreview={handlePreview} maxCount={1}>
                                            <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                                        </Upload>
                                    </Form.Item>
                                </Col>
                            </Row>
                        </Form>:null
                    }
                    {
                        this.state.workflowData.businessCode=='SUMMARY_APPROVAL'?
                        <Form ref={this.permissionFormRef} name="permissionForm" className="common_formStyle accountForm" style={{marginTop:'20px'}}>
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="是否上报控股：" name="projectPermissionRange" rules={[{ required: true, message: '不能为空' }]}>
                                        <Select placeholder="请选择">
                                            <Option value="TZ_RANGE" key="TZ_RANGE">董事长权限范围内，无须后续流转</Option>
                                            <Option value="JT_RANGE" key="JT_RANGE">控股集团前置审批后报股东会审议</Option>
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row>
                        </Form>:null
                    }
                    <WorkflowVerify onRef={ref => this.$WorkflowVerify=ref}/>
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
