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
const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;
class ProjectList extends Component {
    searchFormRef = React.createRef()
    state = {
        list: [
            {
                title: '项目名称',
                dataIndex: 'typeName',
                key: 'typeName',
                width:150,
            },
            {
                title: '项目编号',
                dataIndex: 'customerName',
                key: 'customerName',
                width:150,
            },
            {
                title: '类型',
                dataIndex: 'bankAccountName',
                key: 'bankAccountName',
                width:150,
            },
            {
                title: '融资金额/投资金额（元）',
                dataIndex: 'bankName',
                key: 'bankName',
                width:180,
            },
            {
                title: '融资期限/投资周期',
                dataIndex: 'bankAccountNo',
                key: 'bankAccountNo',
                width:180,
            },
            {
                title: '发起人',
                dataIndex: 'directName',
                key: 'directName',
                width:100,
            },
            {
                title: '接收时间',
                dataIndex: 'directName',
                key: 'directName',
                width:100,
            },
            {
                title: '状态',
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
                            // this.state.tabKey==1 && ishasBtn(this.props.location.state,'审批')?<Button type="link" className="goldLink" size="small" onClick={()=>this.toVerify(record)}>审批</Button>:null
                            <Button type="link" className="goldLink" size="small" onClick={()=>this.toVerify(record)}>审批</Button>
                        }
                        {
                            // ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>:null
                            <Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>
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
            type:'',
            customerName:'',
        },
        showToggle:1,
        rowData:'',
        tabKey:1,
        dialogTitle:'项目申请',
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }

    submitForm = () => {

    }
    toVerify = record => {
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
        const values = await this.searchFormRef.current.getFieldsValue('searchform');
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
    cancelModal = record =>{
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
			}else{
				message.error(res.msg)
			}
		})
    }
    tabCallBack = async (key) => {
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
                    <Tabs defaultActiveKey="1" onChange={this.tabCallBack} className="common_tab_card">
                        <TabPane tab="存续项目" key="1">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                        <Col>
                                            <Form.Item name="customerName">
                                                <Input placeholder="请输入客户名称/证件号查询"/>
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
                        <TabPane tab="已结束项目" key="2">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                        <Col>
                                            <Form.Item name="customerName">
                                                <Input placeholder="请输入客户名称/证件号查询"/>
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
                    <p className="fullScreenTitle">{this.state.dialogTitle}</p>
                    <Form ref={this.submitformRef} name="newFormValue" onFinish={this.submitForm} className="common_formStyle accountForm">
                        <Row>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="项目名称：" name="type">
                                    <Input placeholder="请输入"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="业务类型：" name="type">
                                    <Select onChange={this.typeChange}>
                                        {
                                            (this.state.typeOption || []).map(item=><Option value={item.value.toString()} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="融资方名称：" name="bankAccountName" rules={[{ required: true, message: '不能为空' }]}>
                                    <Input placeholder="请输入"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="融资方证件号：" name="bankAccountName" rules={[{ required: true, message: '不能为空' }]}>
                                    <Input placeholder="请输入"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="法人名称："></Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="法人证件号："></Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="实控人人名称："></Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="法人是否是实控人"></Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="实控人名称"></Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="实控人证件号"></Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="融资金额：" name="bankAccountName" rules={[{ required: true, message: '不能为空' }]}>
                                    <Input placeholder="请输入" suffix="元"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="融资期限：" name="bankAccountName" rules={[{ required: true, message: '不能为空' }]}>
                                    <Input placeholder="请输入" suffix="月"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="融资方式：" name="bankAccountName" rules={[{ required: true, message: '不能为空' }]}>
                                    <Select onChange={this.typeChange}>
                                        {
                                            (this.state.typeOption || []).map(item=><Option value={item.value.toString()} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>                                
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="还款方式：" name="bankAccountName" rules={[{ required: true, message: '不能为空' }]}>
                                    <Select onChange={this.typeChange}>
                                        {
                                            (this.state.typeOption || []).map(item=><Option value={item.value.toString()} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>  
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="年化收益率：" name="bankAccountName" rules={[{ required: true, message: '不能为空' }]}>
                                    <Input placeholder="请输入" suffix="月"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="融资用途：" name="bankAccountName" rules={[{ required: true, message: '不能为空' }]}>
                                    <Input placeholder="请输入"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="管理费率：" name="bankAccountName" rules={[{ required: true, message: '不能为空' }]}>
                                    <Input placeholder="请输入"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="管理费用" name="bankAccountName" rules={[{ required: true, message: '不能为空' }]}>
                                    <Input placeholder="请输入"/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item label="还款来源：" name="applyRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={500} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item label="风控措施：" name="applyRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={200} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item label="申请说明：" name="applyRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={200} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>取 消</Button>
                        <Button className="defaultBtn" onClick={this.cancelModal}>保 存</Button>
                        <Button className="goldBtn" onClick={this.submitVerify}>提 交</Button>
                    </div>
                </div>
			</div>
		)
    }
}
export default withRouter(ProjectList)
