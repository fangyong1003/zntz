import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Tabs, Select, Radio, Modal } from 'antd';
import PayDetail from '@view/finance/PayDetail.jsx'
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx'
import WorkFlowRd from '@/components/workFlow/workFlowRecord.jsx'
import PayRecord from '@view/finance/PayRecord.jsx'
import { tableStyleFun, filterQueryString } from '@public/'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { TabPane } = Tabs;
const { Option } = Select;
export default class PayManage extends Component {
    searchFormRef = React.createRef()
    payFormRef = React.createRef()
    state = {
        list: [
            {
                title: '流程名称',
                dataIndex: 'applyProcessName',
                key: 'applyProcessName',
                width:100,
            },
            {
                title: '单据编号',
                dataIndex: 'paymentNo',
                key: 'paymentNo',
                width:150,
            },
            {
                title: '金额（元）',
                dataIndex: 'totalAmount',
                key: 'totalAmount',
                width:150,
            },
            {
                title: '经办人',
                dataIndex: 'applyOperatorName',
                key: 'applyOperatorName',
                width:180,
            },
            {
                title: '审批完成时间',
                dataIndex: 'payTime',
                key: 'payTime',
                width:100,
            },
            {
                title: '支付时间',
                dataIndex: 'payTime',
                key: 'payTime',
                width:100,
            },
            {
                title: '支付状态',
                dataIndex: 'payStatus',
                key: 'payStatus',
                width:100,
            },
            {
                title: '操作',
                width:100,
                render:(text,record,index)=><>
                    <Button type="link" className="goldLink" size="small" onClick={()=>this.toPay(record)}>支付</Button>
                    <Button type="link" className="goldLink" size="small" onClick={()=>this.toVerify(record)}>审批</Button>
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
            status:'',
        },
        showToggle:1,
        rowData:'',
        detail:'',
        curtormerOption:[],
        curtormerOptions:[],
        curBankOption:[],
        curBankOptions:[],
        visible:false,
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
	getList = () =>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/expense/list`,{
            enablePaging:true,
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            searchName:this.state.searchFormValue.searchName,
            status:this.state.searchFormValue.status,
            approvalOver:this.state.tabStatua,
		}).then(res=>{
            this.setState({
                loading:false,
            })
            if(res.code=='000000'){
                this.setState({
                    // listData:res.data.list||[],
                    listData:[
                            {
                                "id":"10",
                                "expenseNo":"YK220210124000001",
                                "title":"用款审批-王瑞龙-2021年1月24日",
                                "type":"BTS",
                                "status":"1",
                                "statusStr":"审批中",
                                "paymentTime":"1609689600000",
                                "payType":"123123",
                                "totalAmount":"2324234.00",
                                "voucher":"http://172.16.33.16:5080/group1/M00/00/60/rBAhEGANM4SAIl7qAAX59TYycMk460.jpg?fileName=4(1).jpg",
                                "applyOperatorId":"102",
                                "applyOperatorName":"王瑞龙",
                                "applyOperatorDeptId":"47",
                                "applyOperatorDeptName":"技术中心3",
                                "applyRemark":"123123123",
                                "processId":"1984",
                                "processTaskName":"123123123",
                                "processTaskType":"COMMON_NODE",
                                "createTime":"1611477903000",
                                "detailList":[
                                    {
                                        "id":"36",
                                        "expenseId":"10",
                                        "expendCustomerNo":"TLP01220210112000002",
                                        "expendCustomerName":"特朗普",
                                        "incomeCustomerNo":"TLP01220210112000002",
                                        "incomeCustomerName":"特朗普",
                                        "incomeCustomerBankId":"66",
                                        "incomeCustomerBankCardNo":"6543",
                                        "incomeCustomerBankName":"杭州银行",
                                        "amount":"2313123.00"
                                    },
                                    {
                                        "id":"37",
                                        "expenseId":"10",
                                        "expendCustomerNo":"WDC11120210108000002",
                                        "expendCustomerName":"奥特曼",
                                        "incomeCustomerNo":"WDC11120210108000002",
                                        "incomeCustomerName":"奥特曼",
                                        "incomeCustomerBankId":"43",
                                        "incomeCustomerBankCardNo":"12356",
                                        "incomeCustomerBankName":"中国银行",
                                        "amount":"11111.00"
                                    }
                                ],
                                "typeStr":"银转证"
                            },
                            {
                                "id":"9",
                                "expenseNo":"YK220210121000009",
                                "title":"用款审批-王瑞龙-2021年1月21日",
                                "type":"BTS",
                                "status":"1",
                                "statusStr":"审批中",
                                "paymentTime":"1610294400000",
                                "payType":"123123123",
                                "totalAmount":"49249248.00",
                                "voucher":"http://172.16.33.16:5080/group1/M00/00/5F/rBAhEGAJPSuAGoPCAAX59TYycMk313.jpg?fileName=4(1).jpg",
                                "applyOperatorId":"102",
                                "applyOperatorName":"王瑞龙",
                                "applyOperatorDeptId":"47",
                                "applyOperatorDeptName":"技术中心3",
                                "applyRemark":"1231231231231231",
                                "processId":"1980",
                                "processTaskName":"归档",
                                "processTaskType":"END_NODE",
                                "createTime":"1611230244000",
                                "overTime":"1611281665000",
                                "detailList":[
                                    {
                                        "id":"9",
                                        "expenseId":"9",
                                        "expendCustomerNo":"WDC11120210108000002",
                                        "expendCustomerName":"奥特曼",
                                        "incomeCustomerNo":"TLP01220210112000002",
                                        "incomeCustomerName":"特朗普",
                                        "incomeCustomerBankId":"67",
                                        "incomeCustomerBankCardNo":"12356",
                                        "incomeCustomerBankName":"中国银行",
                                        "amount":"12312312.00"
                                    },
                                    {
                                        "id":"12",
                                        "expenseId":"9",
                                        "expendCustomerNo":"WDC11120210108000002",
                                        "expendCustomerName":"奥特曼",
                                        "incomeCustomerNo":"TLP01220210112000002",
                                        "incomeCustomerName":"特朗普",
                                        "incomeCustomerBankId":"67",
                                        "incomeCustomerBankCardNo":"12356",
                                        "incomeCustomerBankName":"中国银行",
                                        "amount":"12312312.00"
                                    },
                                    {
                                        "id":"29",
                                        "expenseId":"9",
                                        "expendCustomerNo":"WDC11120210108000002",
                                        "expendCustomerName":"奥特曼",
                                        "incomeCustomerNo":"TLP01220210112000002",
                                        "incomeCustomerName":"特朗普",
                                        "incomeCustomerBankId":"67",
                                        "incomeCustomerBankCardNo":"12356",
                                        "incomeCustomerBankName":"中国银行",
                                        "amount":"12312312.00"
                                    },
                                    {
                                        "id":"30",
                                        "expenseId":"9",
                                        "expendCustomerNo":"WDC11120210108000002",
                                        "expendCustomerName":"奥特曼",
                                        "incomeCustomerNo":"TLP01220210112000002",
                                        "incomeCustomerName":"特朗普",
                                        "incomeCustomerBankId":"67",
                                        "incomeCustomerBankCardNo":"12356",
                                        "incomeCustomerBankName":"中国银行",
                                        "amount":"12312312.00"
                                    }
                                ],
                                "typeStr":"银转证"
                            }
                    ],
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
    search = async () => {
        const values = await this.searchFormRef.current.getFieldsValue('searchform')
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
            status:'',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    closeLook = () => {
        this.setState({
            showToggle:1,
        })
    }
    lookDetail = record =>{
        this.setState({
            showToggle:2,
            rowData:record,
        })
        API.GET(`/${API.ApiPath}/v1/finance/payment/view/id`,{financeExpenseNo:record.paymentId}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    detail:res.data
                })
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
    toVerify = record => {
        this.setState({
            rowData:record,
            showToggle:3,
        })
        this.$WorkflowVerify.getWorkflowData(record);
    }
    closePay = () => {
        this.setState({
            showToggle:1,
        })
    }
    toPay = record => {
        // API.GET(`/${API.ApiPath}/v1/finance/payment/view/id`,{financeExpenseNo:record.paymentId}).then(res=>{
            // if(res.code=='000000'){        
            //     let detailList = res.data.detailList || [];
            //     this.payFormRef.current.resetFields();
            //     this.payFormRef.current.setFieldsValue({detailList:detailList});
                this.setState({
                    rowData:record,
                    showToggle:4,
                })
        //         detailList.forEach((element,index) => {
        //             if(element.expendCustomerName!=''&&element.expendCustomerName!=undefined){
        //                 this.handleCurSearch(element,index)
        //                 this.handleCurSearchs(element,index)
        //             }
        //         });
        //         this.setState({
        //             detail:res.data
        //         })

        //     }else{
        //         message.error(res.msg)
        //     }
        // })
    }
    handleCurSearch = (obj,index) => {
		API.GET(`/${API.ApiPath}/v1/customer/bank//list/info`,{customerName:obj.expendCustomerName}).then(res=>{
            if(res.code=='000000'){
                this.state.curtormerOption[index] = res.data || [];
                this.setState({
                    curtormerOption:this.state.curtormerOption,
                })
                this.curChange(obj,index)
			}else{
                this.setState({
                    curtormerOption:this.state.curtormerOption,
                })
			}
		})
    }
    curChange = (obj,index) => {
        let arr = [];
        (this.state.curtormerOption[index] || []).forEach(item=>{
            if(obj.expendCustomerNo==item.customerNo){
                arr.push(item);
            }
        })
        this.state.curBankOption[index] = arr;
        this.setState({
            curBankOption:this.state.curBankOption
        })
    }
    handleCurSearchs = (obj,index) => {
		API.GET(`/${API.ApiPath}/v1/customer/bank//list/info`,{customerName:obj.incomeCustomerName}).then(res=>{
            if(res.code=='000000'){
                this.state.curtormerOptions[index] = res.data || [];
                this.setState({
                    curtormerOptions:this.state.curtormerOptions,
                })
                this.curChanges(obj,index)
			}else{
                this.setState({
                    curtormerOptions:this.state.curtormerOptions,
                })
			}
		})
    }
    curChanges = (obj,index) => {
        let arr = [];
        (this.state.curtormerOptions[index] || []).forEach(item=>{
            if(obj.incomeCustomerNo==item.customerNo){
                arr.push(item);
            }
        })
        this.state.curBankOptions[index] = arr;
        this.setState({
            curBankOptions:this.state.curBankOptions
        })
    }
    bankChange = async (value,options,index) => {
        // const values = await this.payFormRef.current.getFieldsValue('detailList');
        // values.detailList[index].incomeCustomerBankNo = options.bankNo;
        // this.payFormRef.current.setFieldsValue(values);
    }
    bankChanges = async (value,options,index) => {   
        const values = await this.payFormRef.current.getFieldsValue('detailList');
        values.detailList[index].incomeCustomerBankNo = options.bankNo;
        this.payFormRef.current.setFieldsValue(values);
    }
    submitPay = async () => {
        const values = await this.payFormRef.current.validateFields();
        values.id = this.state.rowData.id;
        values.payTime = new Date().getTime();
		API.POST(`/${API.ApiPath}/v1/finance/payment/submit`,values).then(res=>{
            if(res.code=='000000'){
                message.success(res.msg);
                this.setState({
                    showToggle:1,
                    pageNum:1,
                },()=>this.getList())
			}else{
                message.error(res.msg)
			}
		})
    }
    submitVerify = async () => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.paymentId = this.state.rowData.id;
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
    tabCallBack = async key => {
        let clearForm = {
            searchName:'',
            status:'',
        }
        await this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
            total:0,
            tabStatua:key,
        },()=>this.getList())
    }
    openRecord = () => {
        this.setState({
            visible:true
        })
    }
    closeRecord = () => {
        this.setState({
            visible:false
        })
    }
	render(){
        const layout = {
            span: { span: 10 },
            offset: { span: 0 },
        };
		return (
			<div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Tabs defaultActiveKey="0" onChange={this.tabCallBack} className="common_tab_card">
                        <TabPane tab="未支付" key="0">
                            <Card bordered={false} hoverable={true} style={{marginBottom:'20px'}} className="common_cardStyle">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                        <Col>
                                            <Form.Item name="searchName">
                                                <Input placeholder="请输入单据编号/创建人查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="status">
                                                <Select allowClear={true}>
                                                    <Option value="" key="">全部</Option>
                                                    <Option value={0} key={0}>待提交</Option>
                                                    <Option value={1} key={1}>审批中</Option>
                                                    <Option value={2} key={2}>审批通过</Option>
                                                    <Option value={3} key={3}>审批不通过</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Button onClick={this.search} className="goldBtn">查询</Button>
                                        </Col>
                                        <Col>
                                            <Button onClick={this.reset} className="goldBtn">重置</Button>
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
                        <TabPane tab="已支付" key="1">
                            <Card bordered={false} hoverable={true} style={{marginBottom:'20px'}} className="common_cardStyle">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                        <Col>
                                            <Form.Item name="searchName">
                                                <Input placeholder="请输入单据编号/创建人查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="status">
                                                <Select allowClear={true}>
                                                    <Option value="" key="">全部</Option>
                                                    <Option value={0} key={0}>待提交</Option>
                                                    <Option value={1} key={1}>审批中</Option>
                                                    <Option value={2} key={2}>审批通过</Option>
                                                    <Option value={3} key={3}>审批不通过</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Button onClick={this.search} className="goldBtn">查询</Button>
                                        </Col>
                                        <Col>
                                            <Button onClick={this.reset} className="goldBtn">重置</Button>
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
                    <PayDetail detailMsg={this.state.detail}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closeLook}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <WorkFlowRd processId={this.state.rowData.processId}/>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">审批</p>
                    <PayDetail detailMsg={this.state.detail}/>
                    <WorkflowVerify rowData={this.state.rowData} onRef={ref => this.$WorkflowVerify=ref}/>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.closeVerify}>取 消</Button>
                        <Button className="goldBtn" onClick={this.submitVerify}>确 认</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <WorkFlowRd processId={this.state.rowData.processId}/>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==4?'':'none'}`}}>
                    <p className="fullScreenTitle">支付</p>
                    <table className="commonTable">
                        <tbody>
                            <tr>
                                <td>流程名称</td>
                                <td>{this.state.rowData.title}</td>
                                <td>发起人</td>
                                <td>{this.state.rowData.applyOperatorName}</td>
                            </tr>
                            <tr>
                                <td>发起部门</td>
                                <td>{this.state.rowData.applyOperatorDeptName}</td>
                                <td>报销/用款金额</td>
                                <td>{this.state.rowData.totalAmount}</td>
                            </tr>
                            <tr>
                                <td>类型</td>
                                <td colSpan={3}>{this.state.rowData.typeStr}</td>
                            </tr>
                            <tr>
                                <td>报销/用款说明</td>
                                <td colSpan={3}>{this.state.rowData.remark}</td>
                            </tr>
                            <tr>
                                <td>用款凭证</td>
                                <td colSpan={3}>
                                    {
                                        (this.state.rowData.voucher?this.state.rowData.voucher.split(','):[]).map(item=><Button type="link" href={item} target="blank" className="goldLink">{filterQueryString(item)}</Button>)
                                    }
                                </td>
                            </tr>
                        </tbody>
                    </table>                
                    <Form ref={this.payFormRef} {...layout} name="payForm" onFinish={this.submitPay} initialValues={{type:''}} className="common_formStyle" style={{marginTop:'20px'}}>
                        <Row>
                            <Col>
                                <table className="common_table_Title">
                                    <tbody>
                                        <tr className="tabTitle">
                                            <td colSpan={5}>账户信息</td>
                                        </tr>
                                        <tr>
                                            <td>用款单位</td>
                                            <td>收款单位</td>
                                            <td>用款金额（元）</td>
                                            <td>性质</td>
                                            <td>支付状态</td>
                                        </tr>
                                        <Form.List name="detailList">
                                            {(fields, { add, remove }) => (
                                                <>
                                                {fields.map((field,index) => (
                                                    <tr key={index}>
                                                        <td key={field.id}>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="客户名称：" name={[field.name, 'expendCustomerName']} fieldKey={[field.fieldKey, 'expendCustomerName']}>
                                                                    <Input disabled style={{width:'100px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行户名：" name={[field.name, 'expendCustomerAccountName']} fieldKey={[field.fieldKey, 'expendCustomerAccountName']}>
                                                                    <Input disabled style={{width:'100px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行账号：" name={[field.name, 'expendCustomerAccountNo']} fieldKey={[field.fieldKey, 'expendCustomerAccountNo']}>
                                                                    <Input disabled style={{width:'100px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行名称：" name={[field.name, 'expendCustomerBankName']} fieldKey={[field.fieldKey, 'expendCustomerBankName']}>
                                                                    <Select onChange={(value,option)=>this.bankChange(value,option,index)} style={{width:'100px'}}>
                                                                        {
                                                                            (this.state.curBankOption[index]||[]).map((item,index)=><Option bankNo={item.bankNo} value={item.id} key={index}>{item.bankName}</Option>)
                                                                        }
                                                                    </Select>
                                                                </Form.Item>
                                                            </div>
                                                        </td>
                                                        <td key={field.id}>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="客户名称：" name={[field.name, 'incomeCustomerName']} fieldKey={[field.fieldKey, 'incomeCustomerName']}>
                                                                    <Input disabled style={{width:'100px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行户名：" name={[field.name, 'incomeCustomerAccountName']} fieldKey={[field.fieldKey, 'incomeCustomerAccountName']}>
                                                                    <Input disabled style={{width:'100px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行账号：" name={[field.name, 'incomeCustomerAccountNo']} fieldKey={[field.fieldKey, 'incomeCustomerAccountNo']}>
                                                                    <Input disabled style={{width:'100px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行名称：" name={[field.name, 'incomeCustomerBankName']} fieldKey={[field.fieldKey, 'incomeCustomerBankName']}>
                                                                    <Select onChange={(value,option)=>this.bankChanges(value,option,index)} style={{width:'100px'}}>
                                                                        {
                                                                            (this.state.curBankOptions[index]||[]).map((item,index)=><Option bankNo={item.bankNo} value={item.id} key={index}>{item.bankName}</Option>)
                                                                        }
                                                                    </Select>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="联行号：" name={[field.name, 'incomeCustomerBankNo']} fieldKey={[field.fieldKey, 'incomeCustomerBankNo']}>
                                                                        <Input disabled style={{width:'100px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                        </td>
                                                        <td key={field.id}>{field.amount}</td>
                                                        <td key={field.id}>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="对公转账：" name={[field.name, 'toPublic']} fieldKey={[field.fieldKey, 'toPublic']}>
                                                                    <Select style={{width:'100px'}}>
                                                                        <Option value={0}>是</Option>
                                                                        <Option value={1}>否</Option>
                                                                    </Select>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="同行转账：" name={[field.name, 'identicalBank']} fieldKey={[field.fieldKey, 'identicalBank']}>
                                                                    <Select style={{width:'100px'}}>
                                                                        <Option value={0}>是</Option>
                                                                        <Option value={1}>否</Option>
                                                                    </Select>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="付款用途：" name={[field.name, 'payPurpose']} fieldKey={[field.fieldKey, 'payPurpose']}>
                                                                    <Select style={{width:'100px'}}>
                                                                        <Option value="服务费">服务费</Option>
                                                                        <Option value="往来款">往来款</Option>
                                                                        <Option value="报销款">报销款</Option>
                                                                        <Option value="业务费">业务费</Option>
                                                                        <Option value="租赁费">租赁费</Option>
                                                                        <Option value="水电费">水电费</Option>
                                                                    </Select>
                                                                </Form.Item>
                                                            </div>
                                                        </td>
                                                        <td key={field.id}>{field.payStatus}</td>
                                                    </tr>
                                                ))}
                                                </>
                                            )}
                                        </Form.List>
                                    </tbody>
                                </table>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item name="paymentType" label="支付方式：">
                                    <Radio.Group className="goldRadio">
                                        <Radio value="B_C_DIRECT">银企直连</Radio>
                                        <Radio value="E_BANK）">网银支付</Radio>
                                    </Radio.Group>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item name="applyRemark" label="支付说明：">
                                    <Input placeholder="请输入不超过50字"/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item name="payPassword" label="交易密码：" rules={[{ required: true, message: '不能为空' }]}>
                                    <Input.Password placeholder="请输入交易密码" style={{wdith:'350px'}}/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item label="OA审批记录：" style={{lineHeight:'40px'}}>
                                    <Button type="link" className="goldLink" size="small" onClick={this.openRecord}>查看</Button>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.closePay}>取 消</Button>
                        <Button className="goldBtn" onClick={this.submitPay}>确 认</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <WorkFlowRd processId={this.state.rowData.processId}/>
                </div>
                <Modal title="审批记录" forceRender visible={this.state.visible} style={{minWidth:'960px'}}
                    footer={[
                        <Button className="defaultBtn" onClick={this.closeRecord}>取消</Button>,
                        <Button className="goldBtn" onClick={this.closeRecord}>确定</Button>,
                    ]}>
                    <PayRecord recordList={this.state.detail.oaApprovalRecordList}/>
                </Modal>
            </div>
		)
    }
}
