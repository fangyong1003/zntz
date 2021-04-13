import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Select, Popconfirm, DatePicker } from 'antd';
import moment from 'moment';
import ProjectDetail from '@view/project/ProjectDetail.jsx'
import Records from '@/components/workFlow/Records.jsx'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { tableStyleFun } from '@public/'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { TextArea } = Input;
const { Option } = Select;
class ProjectApply extends Component {
    submitformRef = React.createRef()
    searchFormRef = React.createRef()
    finishFormRef = React.createRef()
    repayFormRef = React.createRef()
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
                    `${record.termNum||''}${record.termUnit||''}`
                }</>
            },
            {
                title: '发起人',
                dataIndex: 'applyOperatorName',
                key: 'applyOperatorName',
                width:100,
            },
            {
                title: '添加时间',
                dataIndex: 'createTime',
                key: 'createTime',
                width:100,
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
                        <Button type="link" className="goldLink" size="small" onClick={record=>this.addItem(2,record)}>编辑</Button>
                        <Button type="link" className="goldLink" size="small">发起合同</Button>
                        <Button type="link" className="goldLink" size="small">发起用款</Button>
                        <Button type="link" className="goldLink" size="small" onClick={record=>this.repay(record)}>还款</Button>
                        <Button type="link" className="goldLink" size="small" onClick={record=>this.finish(record)}>结束</Button>
                        <Button type="link" className="goldLink" size="small" onClick={record=>this.lookDetail(record)}>查看</Button>
                        {record.status=='新增'?
                            <Popconfirm
                                title="请确认是否删除该项目！"
                                onConfirm={record=>this.deleteProject(record)}
                                okText="确 定"
                                cancelText="取 消"
                            >
                            {ishasBtn(this.props.location.state,'删除')?
                            <Button type="link" className="goldLink" size="small">删除</Button>:null}
                            </Popconfirm>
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
            type:'',
            name:'',
        },
        showToggle:5,
        rowData:'',
        dialogTitle:'项目申请',
        typeOption:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'权益类-可转债',
                value:'0',
            },
            {
                label:'权益类-可交债',
                value:'1',
            },
            {
                label:'权益类-股票',
                value:'2',
            },
            {
                label:'债项类-房产类',
                value:'3',
            },
            {
                label:'债项类-非房产类',
                value:'4',
            },
        ],
        statusOption:[],
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
    submitForm = () => {

    }
    repay = record => {
        this.setState({
            rowData:record,
            showToggle:5,
        })
    }
    submitRepay = async () => {//还款
        const values = await this.finishFormRef.current.validateFields();
		API.POST(`/${API.ApiPath}/v1/project/repayment/submit`,{
			id:this.state.rowData.id,
			projectNo:this.state.rowData.projectNo,
			projectApplyId:values.projectApplyId,
			payTime:values.payTime,
			principal:values.principal,
			interest:values.interest,
			managementAmount:values.managementAmount,
			penaltyAmount:values.penaltyAmount,
			processRemark:values.processRemark,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    showToggle:1,
                })
                this.getList();
                message.success(res.msg);
			}else{
                message.error(res.msg);
			}
		})
    }
    finish = record => {
        this.setState({
            rowData:record,
            showToggle:4,
        })
    }
    submitFinish = async () => {//结束
        const values = await this.finishFormRef.current.validateFields();
		API.POST(`/${API.ApiPath}/v1/project/over/submit`,{
			id:this.state.rowData.id,
			projectNo:this.state.rowData.projectNo,
			overTime:values.overTime,
			processRemark:values.processRemark,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    showToggle:1,
                })
                this.getList();
                message.success(res.msg);
			}else{
                message.error(res.msg);
			}
		})
    }
    deleteProject = record => {//删除
		API.POST(`/${API.ApiPath}/v1/project/delete`,{
			projectId:record.id,
		}).then(res=>{
            if(res.code=='000000'){
                this.getList();
                message.success(res.msg);
			}else{
                message.error(res.msg);
			}
		})
    }
    addItem = (type,record) => {
        this.setState({
            dialogTitle:type==1?'项目申请':'编辑项目',
            rowData:record,
            showToggle:3,
        })
    }
	getList = ()=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/project/apply/list`,{
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            name:this.state.searchFormValue.name,
            type:this.state.searchFormValue.type,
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
            name:'',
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
	render(){
		return (
			<div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                        <Row>
                            <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                <Col>
                                    <Form.Item name="name">
                                        <Input placeholder="请输入项目名称查询"/>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Form.Item name="type" label="类型">
                                        <Select onChange={this.typeChange}>
                                            {
                                                (this.state.typeOption || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                            }
                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Form.Item name="status" label="状态">
                                        <Select onChange={this.typeChange}>
                                            {
                                                (this.state.statusOption || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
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
                                <Col>
                                    <Button className="goldBorderBtn" onClick={() =>this.addItem(1)}>新 增</Button>
                                </Col>
                                <Col>
                                    <Button className="goldBorderBtn" style={{marginLeft:'10px'}}>导 出</Button>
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
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==2?'':'none'}`}}>
                    <p className="fullScreenTitle">查看</p>
                    <ProjectDetail rowData={this.state.rowData} type={1}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancelModal}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <Records onRef={ref => this.$Recordss=ref}/>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">{this.state.dialogTitle}</p>
                    <Form ref={this.submitformRef} name="submitform" onFinish={this.submitForm} className="common_formStyle accountForm">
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
                                            (this.state.typeOption || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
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
                                            (this.state.typeOption || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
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
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==4?'':'none'}`}}>
                    <p className="fullScreenTitle">登记结束</p>
                    <Form ref={this.finishFormRef} name="finishForm" onFinish={this.submitFinish} className="common_formStyle accountForm">
                        <Row>
                            <Col span={12}>
                                <Form.Item label="项目名称："></Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item label="结束日期：" name="overTime" rules={[{ required: true, message: '不能为空' }]} >
                                    <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                                </Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="结束原因：" name="applyRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入结束原因" maxLength={200} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>关 闭</Button>
                        <Button className="goldBtn" onClick={this.submitFinish}>提 交</Button>
                    </div>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==5?'':'none'}`}}>
                    <p className="fullScreenTitle">还款登记</p>
                    <Form ref={this.repayFormRef} name="repayForm" onFinish={this.submitRepay} className="common_formStyle accountForm">
                        <Row>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="项目名称："></Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="还款日期：" name="payTime" rules={[{ required: true, message: '不能为空' }]} >
                                    <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="还款本金：" name="principal" rules={[{ required: true, message: '不能为空' }]} >
                                    <Input placeholder="请输入" suffix="元"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="还款利息：" name="interest" rules={[{ required: true, message: '不能为空' }]} >
                                    <Input placeholder="请输入" suffix="元"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="管理费：" name="managementAmount" rules={[{ required: true, message: '不能为空' }]} >
                                    <Input placeholder="请输入" suffix="元"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="罚息：" name="penaltyAmount" rules={[{ required: true, message: '不能为空' }]} >
                                    <Input placeholder="请输入" suffix="元"/>
                                </Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="还款总额："></Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="申请说明：" name="processRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入申请说明" maxLength={200} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>关 闭</Button>
                        <Button className="goldBtn" onClick={this.submitRepay}>提 交</Button>
                    </div>
                </div>
			</div>
		)
    }
}
export default withRouter(ProjectApply)
