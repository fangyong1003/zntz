import React, {Component} from 'react'
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, Tabs, message, Select } from 'antd';
import WarrentDetail from '@view/warrant/WarrentDetail.jsx'
import MortgageDetail from '@view/warrant/MortgageDetail.jsx'
import PledgeDetail from '@view/warrant/PledgeDetail.jsx'
import ReliveDetail from '@view/warrant/ReliveDetail.jsx'
import ReliveVerifyDetail from '@view/warrant/ReliveVerifyDetail.jsx'
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx'
import WorkFlowRecord from '@/components/workFlow/WorkFlowRecord.jsx'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { tableStyleFun } from '@public/'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { TabPane } = Tabs;
const { Option } = Select;
class WarrantVerify extends Component {
    searchFormRef = React.createRef()
    searchFormRef1 = React.createRef()
    state = {
        list: [
            {
                title: '担保品编号',
                dataIndex: 'warrantNo',
                key: 'warrantNo',
                width:180,
            },
            {
                title: '项目名称',
                dataIndex: 'projectName',
                key: 'projectName',
                width:150,
            },
            {
                title: '担保类型',
                dataIndex: 'typeStr',
                key: 'typeStr',
                width:120,
            },
            {
                title: '担保人',
                dataIndex: 'customerName',
                key: 'customerName',
                width:200,
            },
            {
                title: '债权人',
                dataIndex: 'creditorCustomerName',
                key: 'creditorCustomerName',
                width:200,
            },
            {
                title: '被担保人',
                dataIndex: 'debtorCustomerName',
                key: 'debtorCustomerName',
                width:200,
            },
            {
                title: '担保金额（元）',
                dataIndex: 'amount',
                key: 'amount',
                width:150,
            },
            {
                title: '担保到期日',
                dataIndex: 'endTime',
                key: 'endTime',
                width:180,
            },
            {
                title: '审批类型',
                dataIndex: 'warrantApprovalTypeStr',
                key: 'warrantApprovalTypeStr',
                width:120,
            },
            {
                title: '操作',
                width:150,
                fixed: 'right',
                render:(text,record,index)=>
                    <div>
                        {
                            this.state.tabKey=='1'&&ishasBtn(this.props.location.state,'审批')?<Button type="link" className="goldLink" size="small" onClick={()=>this.toVerify(record)}>审批</Button>:null
                        }
                        {
                            ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>:null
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
            searchName:'',
            warrantType:'',
            projectNo:'',
        },
        showToggle:1,
        rowData:'',
        tabKey:1,
        detailMsg:'',
        typeOption:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'抵押',
                value:'MORTGAGE',
            },
            {
                label:'质押',
                value:'PLEDGE',
            },
            {
                label:'担保',
                value:'WARRANT',
            }
        ],
        projectOption:[],
    }
	UNSAFE_componentWillMount(){
        this.getList();
        this.getProjectList();
    }
    getProjectList = () => {
		API.POST(`/${API.ApiPath}/v1/project/simple/list`,{
			pageNum:1,
            pageSize:100,
            projectTabTag:0,
            enablePaging:false,
		}).then(res=>{
            if(res.code=='000000'){
                res.data.list.unshift({
                    name:'全部',
                    projectNo:'',
                })
                this.setState({
                    projectOption:res.data.list||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    projectOption:[]
                })
			}
		})
    }
	getList = ()=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/warrant/approval/list`,{
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            searchName:this.state.searchFormValue.searchName||'',
            warrantType:this.state.searchFormValue.warrantType,
            projectNo:this.state.searchFormValue.projectNo,
            approvalType:this.state.tabKey,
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
        console.log(values);
        this.setState({
            searchFormValue:values,
            pageNum:1,
        },()=>this.getList())
    }
    search1 = async () => {
        const values = await this.searchFormRef1.current.getFieldsValue();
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
            warrantType:'',
            projectNo:'',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    reset1 = () => {
        let clearForm = {
            searchName:'',
            warrantType:'',
            projectNo:'',
        }
        this.searchFormRef1.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    lookDetail = record =>{
        this.$Records.getList(record.processId);
        this.getDetail(record);
        this.setState({
            showToggle:2,
            rowData:record,
        })
    }
    toVerify = record =>{
        this.$Recordss.getList(record.processId);
        this.$WorkflowVerify.getWorkflowData(record);
        this.getDetail(record);
        this.setState({
            showToggle:3,
            rowData:record,
        })
    }
    submitVerify = async () => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.warrantNo = this.state.rowData.warrantNo;
		API.POST(`/${API.ApiPath}/v1/warrant/approval`,verifyData).then(res=>{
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
    getDetail = record => {
		API.POST(`/${API.ApiPath}/v1/warrant/apply/detail`,{
            warrantApplyId:record.warrantApplyId,
            processId:record.processId
        }).then(res=>{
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
    }
    cancelModal = () =>{
        this.setState({
            showToggle:1,
        })
    }
    tabCallBack = async (key) => {
        await this.searchFormRef.current.resetFields();
        await this.searchFormRef1.current.resetFields();
        let clearForm = {
            searchName:'',
            warrantType:'',
            projectNo:'',
        }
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
		return (
			<div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Tabs defaultActiveKey="1" onChange={this.tabCallBack} className="common_tab_card">
                        <TabPane tab="待审批" key="1">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{warrantType:'',projectNo:''}}>
                                        <Col>
                                            <Form.Item name="searchName">
                                                <Input placeholder="请输入担保品编号/被担保人/担保人查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="warrantType" label="担保类型：">
                                                <Select>
                                                    {
                                                        (this.state.typeOption||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select> 
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="projectNo" label="项目名称：">
                                                <Select>
                                                    {
                                                        (this.state.projectOption||[]).map(item=><Option value={item.projectNo} key={item.projectNo}>{item.name}</Option>)
                                                    }
                                                </Select>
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
                        <TabPane tab="已审批" key="2">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef1} name="searchform" onFinish={this.search} initialValues={{warrantType:'',projectNo:''}}>
                                        <Col>
                                            <Form.Item name="searchName">
                                                <Input placeholder="请输入担保品编号/被担保人/担保人查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="warrantType" label="担保类型：">
                                                <Select>
                                                    {
                                                        (this.state.typeOption||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select> 
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="projectNo" label="项目名称：">
                                                <Select>
                                                    {
                                                        (this.state.projectOption||[]).map(item=><Option value={item.projectNo} key={item.projectNo}>{item.name}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Button onClick={this.search1} className="goldBtn">查询</Button>
                                        </Col>
                                        <Col>
                                            <Button onClick={this.reset1} className="defaultBtn">重置</Button>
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
                    {/* 抵押 */}
                    {
                        this.state.rowData.type=='MORTGAGE'?<MortgageDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {/* 质押 */}
                    {
                        this.state.rowData.type=='PLEDGE'?<PledgeDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {/* 保证 */}
                    {
                        this.state.rowData.type=='WARRANT'?<WarrentDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {/* 解除查看 */}
                    {
                        this.state.detailMsg.relieveDetail&&this.state.detailMsg.relieveDetail.applyTime?<ReliveDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancelModal}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <WorkFlowRecord onRef={ref => this.$Records=ref}/>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">审批</p>
                    {
                        this.state.rowData.warrantApprovalType!='RELIEVE'?<>
                        
                        {/* 抵押 */}
                        {
                            this.state.rowData.type=='MORTGAGE'?<MortgageDetail detailMsg={this.state.detailMsg}/>:null
                        }
                        {/* 质押 */}
                        {
                            this.state.rowData.type=='PLEDGE'?<PledgeDetail detailMsg={this.state.detailMsg}/>:null
                        }
                        {/* 保证 */}
                        {
                            this.state.rowData.type=='WARRANT'?<WarrentDetail detailMsg={this.state.detailMsg}/>:null
                        }
                        </>:null
                    }
                    {
                    //  解除   
                        this.state.rowData.warrantApprovalType=='RELIEVE'?<ReliveVerifyDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    <WorkflowVerify onRef={ref => this.$WorkflowVerify=ref}/>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>取 消</Button>
                        <Button className="goldBtn" onClick={this.submitVerify}>确 认</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <WorkFlowRecord onRef={ref => this.$Recordss=ref}/>
                </div>
			</div>
		)
    }
}
export default withRouter(WarrantVerify)
