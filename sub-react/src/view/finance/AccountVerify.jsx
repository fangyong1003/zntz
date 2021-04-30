import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Select, Tabs } from 'antd';
import AccountDetail from '@view/finance/AccountDetail.jsx'
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx'
import Records from '@/components/workFlow/Records.jsx'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { tableStyleFun } from '@public/'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { Option } = Select;
const { TabPane } = Tabs;
class AccountVerify extends Component {
    searchFormRef = React.createRef()
    state = {
        list: [
            {
                title: '账户类型',
                dataIndex: 'typeName',
                key: 'typeName',
                width:150,
            },
            {
                title: '客户名称',
                dataIndex: 'customerName',
                key: 'customerName',
                width:150,
            },
            {
                title: '户名',
                dataIndex: 'bankAccountName',
                key: 'bankAccountName',
                width:150,
            },
            {
                title: '开户行名称/券商名称',
                dataIndex: 'bankName',
                key: 'bankName',
                width:150,
            },
            {
                title: '银行账号/资金账号',
                dataIndex: 'bankAccountNo',
                key: 'bankAccountNo',
                width:180,
            },
            {
                title: '银企支付',
                dataIndex: 'directName',
                key: 'directName',
                width:100,
            },
            {
                title: '操作',
                width:100,
                fixed: 'right',
                render:(text,record,index)=>
                    <div>
                        {
                            this.state.tabKey==1 && ishasBtn(this.props.location.state,'审批')?<Button type="link" className="goldLink" size="small" onClick={()=>this.toVerify(record)}>审批</Button>:null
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
        typeOption:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'银行账户-一般户',
                value:'BGA',
            },
            {
                label:'银行账户-基本户',
                value:'BBA',
            },
            {
                label:'银行账户-监管户',
                value:'BSA',
            },
            {
                label:'证券账户',
                value:'SA',
            },
            {
                label:'银行账户-虚拟户',
                value:'BVA',
            },
        ],
        searchFormValue:{
            type:'',
            customerName:'',
        },
        showToggle:1,
        rowData:'',
        tabKey:1,
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
    toVerify = record => {
        this.$Records.getList(record.processId);
        this.setState({
            rowData:record,
            showToggle:3,
        })
        this.$WorkflowVerify.getWorkflowData(record);
    }
	getList = ()=>{
        this.setState({
            loading:true,
        })
        let UrlStrDoing = `/${API.ApiPath}/v1/finance/account/apply/doing`;
        let UrlStrDone = `/${API.ApiPath}/v1/finance/account/apply/done`;
		API.POST(this.state.tabKey==1?UrlStrDoing:UrlStrDone,{
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            customerName:this.state.searchFormValue.customerName,
            type:this.state.searchFormValue.type,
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
            type:'',
            customerName:'',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    lookDetail = record =>{
        this.$Recordss.getList(record.processId);
        this.setState({
            showToggle:2,
            rowData:record,
        })
    }
    cancelModal = () =>{
        this.setState({
            showToggle:1,
        })
    }
    submitVerify = async () => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.applyId = this.state.rowData.id;
		API.POST(`/${API.ApiPath}/v1/finance/account/apply/approval`,verifyData).then(res=>{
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
    tabCallBack = async (key) => {
        let clearForm = {
            type:'',
            customerName:'',
        }
        await this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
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
                    <Tabs defaultActiveKey="1" onChange={this.tabCallBack} className="common_tab_card">
                        <TabPane tab="待处理" key="1">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                        <Col>
                                            <Form.Item label="名称" name="customerName">
                                                <Input placeholder="请输入客户名称查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item label="账户类型：" name="type">
                                                <Select allowClear={true}>
                                                    {
                                                        this.state.typeOption.map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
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
                        <TabPane tab="已处理" key="2">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                        <Col>
                                            <Form.Item label="名称" name="customerName">
                                                <Input placeholder="请输入客户名称查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item label="账户类型：" name="type">
                                                <Select allowClear={true}>
                                                    {
                                                        this.state.typeOption.map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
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
                    </Tabs>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==2?'':'none'}`}}>
                    <p className="fullScreenTitle">查看</p>
                    <AccountDetail rowData={this.state.rowData} type={1}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancelModal}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <Records onRef={ref => this.$Recordss=ref}/>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">审批</p>
                    <AccountDetail rowData={this.state.rowData} type={1}/>
                    <WorkflowVerify rowData={this.state.rowData} onRef={ref => this.$WorkflowVerify=ref}/>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>取 消</Button>
                        <Button className="goldBtn" onClick={this.submitVerify}>确 认</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <Records onRef={ref => this.$Records=ref}/>
                </div>
			</div>
		)
    }
}
export default withRouter(AccountVerify)
