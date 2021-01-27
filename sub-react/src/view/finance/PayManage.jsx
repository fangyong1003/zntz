import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Tabs, Select, Radio, Modal } from 'antd';
import PayDetail from '@view/finance/PayDetail.jsx'
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx'
import Records from '@/components/workFlow/Records.jsx'
import PayRecord from '@view/finance/PayRecord.jsx'
import md5 from 'js-md5'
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
                dataIndex: 'title',
                key: 'title',
                width:200,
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
                dataIndex: 'operatorName',
                key: 'operatorName',
                width:100,
            },
            {
                title: '审批完成时间',
                dataIndex: 'payTime',
                key: 'payTime',
                width:180,
            },
            {
                title: '支付时间',
                dataIndex: 'payTime',
                key: 'payTime',
                width:180,
            },
            {
                title: '支付状态',
                dataIndex: 'statusStr',
                key: 'statusStr',
                width:100,
            },
            {
                title: '操作',
                width:150,
                fixed: 'right',
                render:(text,record,index)=><>
                    <Button type="link" className="goldLink" size="small" onClick={()=>this.toPay(record)}>支付</Button>
                    {
                        record.approvalPermission?<Button type="link" className="goldLink" size="small" onClick={()=>this.toVerify(record)}>审批</Button>:null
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
            status:'',
        },
        showToggle:1,
        rowData:'',
        detail:'',
        bankOption:[],
        visible:false,
        tabStatus:0,
        searchBankName:'',
        curtormerOptions:[],
        searchCurNames:'',
        accountOption:[],
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
    bankChanges = async (value,option,index) => {
        const values = await this.payFormRef.current.getFieldsValue('detailList');
        values.detailList[index].expendCustomerAccountName = option.bankAccountName;
        values.detailList[index].expendCustomerAccountNo = option.children[1];
        this.payFormRef.current.setFieldsValue(values);
    }
    curChange = (value,option,index) => {
		API.POST(`/${API.ApiPath}/v1/finance/account/list`,{customerNo:option.value}).then(res=>{
            if(res.code=='000000'){
                this.state.accountOption[index] = res.data.list || [];
                this.setState({
                    accountOption:this.state.accountOption,
                })
			}else{
                this.setState({
                    accountOption:this.state.accountOption,
                })
			}
		})
    } 
    handleCurSearchs = (value,index) => {
		API.GET(`/${API.ApiPath}/v1/customer/bank//list/info`,{customerName:value}).then(res=>{
            if(res.code=='000000'){
                this.state.curtormerOptions[index] = res.data || [];
                this.setState({
                    curtormerOptions:this.state.curtormerOptions,
                    searchCurNames:value,
                })
			}else{
                this.setState({
                    curtormerOptions:this.state.curtormerOptions,
                })
			}
		})
    }
    bankChange = async (value,option,index) =>{
        const values = await this.payFormRef.current.getFieldsValue('detailList');
        values.detailList[index].incomeCustomerBankNo = option.value;
        this.payFormRef.current.setFieldsValue(values);
    }	
    handleBankSearch = (value,index) => {//银行卡模糊搜索
		API.GET(`/${API.ApiPath}/v1/customer/bank/list`,{fullName:value}).then(res=>{
            if(res.code=='000000'){
                this.state.bankOption[index] = res.data||[];
                this.setState({
                    searchBankName:value,
                    bankOption:this.state.bankOption
                })
			}else{
                this.state.bankOption[index] = [];
                this.setState({
                    searchBankName:'',
                    bankOption:this.state.bankOption
                })
			}
		})
    }
	getList = () =>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/payment/list`,{
            enablePaging:true,
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            searchName:this.state.searchFormValue.searchName,
            status:this.state.searchFormValue.status,
            approvalOver:this.state.tabStatus,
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
        this.$Records.getList(record.processId);
        this.setState({
            showToggle:2,
            rowData:record,
        })
        API.GET(`/${API.ApiPath}/v1/finance/payment/view/id`,{paymentId:record.id}).then(res=>{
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
        this.$Recordss.getList(record.processId);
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
        this.$Recordsss.getList(record.processId);
        this.setState({
            rowData:record,
            showToggle:4,
        })
        API.GET(`/${API.ApiPath}/v1/finance/payment/view/id`,{paymentId:record.id}).then(res=>{
            if(res.code=='000000'){        
                let detailList = res.data.detailList || [];
                this.payFormRef.current.resetFields();
                detailList.forEach((element,index) => {
                    console.log(element)
                    this.handleBankSearch(element.incomeCustomerBankName,index);
                    this.curChange(element.expendCustomerName,{value:element.expendCustomerNo},index);
                });
                this.payFormRef.current.setFieldsValue({detailList:detailList});
                this.setState({
                    detail:res.data,
                })

            }else{
                message.error(res.msg)
            }
        })
    }
    submitPay = async () => {
        const values = await this.payFormRef.current.validateFields();
        let para = JSON.parse(JSON.stringify(values));
        let arr = [];
        para.id = this.state.rowData.id;
        para.payTime = new Date().getTime();
        para.payPassword = md5(values.payPassword);
        if(this.state.rowData.processTaskType=='START_NODE'){
            API.GET(`/${API.ApiPath}/v1/approval/common/use/apply/process`,{processId:this.state.rowData.processId}).then(async res=>{
                if(res.code=='000000'){
                    let verifyData = {
                        processId: this.state.rowData.processId,
                        executeType: res.data.executeType,
                        executeId: res.data.executeId,
                    }
                    (values.detailList || []).forEach(element=>{
                        arr.push({
                            processId:verifyData.processId,
                            executeType:verifyData.executeType,
                            executeId:verifyData.executeId,

                            paymentId:this.state.rowData.id,
                            expendCustomerNo:element.expendCustomerNo,
                            expendCustomerBankId:element.expendCustomerBankName?element.expendCustomerBankName.key:'',
                            incomeCustomerBankName:element.incomeCustomerBankName,
                            incomeCustomerBankNo:element.incomeCustomerBankNo,
                            toPublic:element.toPublic,
                            identicalBank:element.identicalBank,
                            payPurpose:element.payPurpose,
                        })
                    })
                    para.detailList = arr;
                    API.POST(`/${API.ApiPath}/v1/finance/payment/submit`,para).then(res=>{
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
                }else{
                    message.error(res.msg)
                }
            })
        }else{
            (values.detailList || []).forEach(element=>{
                arr.push({
                    paymentId:this.state.rowData.id,
                    expendCustomerNo:element.expendCustomerNo,
                    expendCustomerBankId:element.expendCustomerBankName?element.expendCustomerBankName.key:'',
                    incomeCustomerBankName:element.incomeCustomerBankName,
                    incomeCustomerBankNo:element.incomeCustomerBankNo,
                    toPublic:element.toPublic,
                    identicalBank:element.identicalBank,
                    payPurpose:element.payPurpose,
                })
            })
            para.detailList = arr;
            API.POST(`/${API.ApiPath}/v1/finance/payment/submit`,para).then(res=>{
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
            tabStatus:key,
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
        const fileList = this.state.detail.voucher?this.state.detail.voucher:'';
        const UrlPath = props => {
            const { url } = props;
            return(
                url&&url.expenseFilePath?
                <Button type="link" className="goldLink" hre={url.expenseFilePath} target="blank">导出</Button>
                :null
            )
        }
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
                    <p className="fullScreenTitle">
                        <span>查看</span>
                        <span style={{position:'absolute',right:'50px',fontSize:'14px',color:'#7B7D86'}}>{this.state.rowData.sourceChannel=='OA_FINANCE_EXPENSE'?'OA用款审批单':''}</span>
                    </p>
                    <PayDetail detailMsg={this.state.detail}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closeLook}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <Records onRef={ref => this.$Records=ref}/>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">
                        <span>审批</span>
                        <span style={{position:'absolute',right:'50px',fontSize:'14px',color:'#7B7D86'}}>{this.state.rowData.sourceChannel=='OA_FINANCE_EXPENSE'?'OA用款审批单':''}</span>
                        </p>
                    <PayDetail detailMsg={this.state.detail}/>
                    <WorkflowVerify rowData={this.state.rowData} onRef={ref => this.$WorkflowVerify=ref}/>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.closeVerify}>取 消</Button>
                        <Button className="goldBtn" onClick={this.submitVerify}>确 认</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <Records onRef={ref => this.$Recordss=ref}/>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==4?'':'none'}`}}>
                    <p className="fullScreenTitle">
                        <span>支付</span>
                        <span style={{position:'absolute',right:'50px',fontSize:'14px',color:'#7B7D86'}}>{this.state.rowData.sourceChannel=='OA_FINANCE_EXPENSE'?'OA用款审批单':''}</span>
                    </p>
                    <table className="commonTable">
                        <tbody>
                            <tr>
                                <td>流程名称</td>
                                <td>{this.state.detail.title}</td>
                                <td>发起人</td>
                                <td>{this.state.detail.operatorName}</td>
                            </tr>
                            <tr>
                                <td>发起部门</td>
                                <td>{this.state.detail.operateDeptName}</td>
                                <td>报销/用款金额</td>
                                <td>{this.state.detail.totalAmount}</td>
                            </tr>
                            <tr>
                                <td>类型</td>
                                <td colSpan={3}>{this.state.detail.typeStr}</td>
                            </tr>
                            <tr>
                                <td>报销/用款说明</td>
                                <td colSpan={3}>{this.state.detail.applyRemark}</td>
                            </tr>
                            <tr>
                                <td>用款凭证</td>
                                <td colSpan={3}>
                                    {
                                        (fileList?fileList.split(','):[]).map(item=><Button type="link" href={item} target="blank" className="goldLink">{filterQueryString(item)}</Button>)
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
                                            <td colSpan={6}>账户信息</td>
                                        </tr>
                                        <tr>
                                            <td>用款单位</td>
                                            <td>收款单位</td>
                                            <td>用款金额（元）</td>
                                            <td>性质</td>
                                            <td>支付状态</td>
                                            <td>操作</td>
                                        </tr>
                                        <Form.List name="detailList">
                                            {(fields, { add, remove }) => (
                                                <>
                                                {fields.map((field,index) => (
                                                    <tr key={index}>
                                                        <td key={field.id}>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="客户名称：" name={[field.name, 'expendCustomerName']} fieldKey={[field.fieldKey, 'expendCustomerName']}>
                                                                    <Select showSearch filterOption={false} onSearch={value=>this.handleCurSearchs(value,index)} value={this.state.searchCurNames} style={{width:'150px'}} onChange={(value,option)=>this.curChange(value,option,index)}>
                                                                        {
                                                                            (this.state.curtormerOptions[index]||[]).map(item=><Option value={item.customerNo} key={item.id}>{item.bankAccountName}</Option>)
                                                                        }
                                                                    </Select>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行名称：" name={[field.name, 'expendCustomerBankName']} fieldKey={[field.fieldKey, 'expendCustomerBankName']}>
                                                                    <Select showSearch labelInValue filterOption={false} value={this.state.searchBankName} onChange={(value,option)=>this.bankChanges(value,option,index)} style={{width:'150px'}}>
                                                                        {
                                                                            (this.state.accountOption[index] || []).map(item=><Option value={item.id} key={item.id} bankAccountName={item.bankAccountName}>{item.bankName}{item.bankAccountNo}</Option>)
                                                                        }
                                                                    </Select>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行户名：" name={[field.name, 'expendCustomerAccountName']} fieldKey={[field.fieldKey, 'expendCustomerAccountName']}>
                                                                    <Input disabled style={{width:'150px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行账号：" name={[field.name, 'expendCustomerAccountNo']} fieldKey={[field.fieldKey, 'expendCustomerAccountNo']}>
                                                                    <Input disabled style={{width:'150px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                        </td>
                                                        <td key={field.id}>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="客户名称：" name={[field.name, 'incomeCustomerName']} fieldKey={[field.fieldKey, 'incomeCustomerName']}>
                                                                    <Input disabled style={{width:'150px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行户名：" name={[field.name, 'incomeCustomerAccountName']} fieldKey={[field.fieldKey, 'incomeCustomerAccountName']}>
                                                                    <Input disabled style={{width:'150px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行账号：" name={[field.name, 'incomeCustomerAccountNo']} fieldKey={[field.fieldKey, 'incomeCustomerAccountNo']}>
                                                                    <Input disabled style={{width:'150px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            {this.state.detail.sourceChannel!='OA_FINANCE_EXPENSE'?
                                                                <>
                                                                    <div>
                                                                        <Form.Item className="common_disabled" label="银行名称：" name={[field.name, 'incomeCustomerBankName']} fieldKey={[field.fieldKey, 'incomeCustomerBankName']}>
                                                                            <Input disabled style={{width:'150px'}}/>
                                                                        </Form.Item>
                                                                    </div>
                                                                    <div>
                                                                        <Form.Item className="common_disabled" label="联行号：" name={[field.name, 'incomeCustomerBankNo']} fieldKey={[field.fieldKey, 'incomeCustomerBankNo']}>
                                                                            <Input disabled style={{width:'150px'}}/>
                                                                        </Form.Item>
                                                                    </div>
                                                                </>
                                                                :<>
                                                                    <div>
                                                                        <Form.Item className="common_disabled" label="银行名称：" name={[field.name, 'incomeCustomerBankName']} fieldKey={[field.fieldKey, 'incomeCustomerBankName']}>
                                                                            <Select showSearch labelInValue filterOption={false} onSearch={value=>this.handleBankSearch(value,index)} value={this.state.searchBankName} onChange={(value,option)=>this.bankChange(value,option,index)} style={{width:'150px'}}>
                                                                                {
                                                                                    (this.state.bankOption[index] || []).map(item=><Option value={item.lineNumber} key={item.lineNumber}>{item.branchAlias}</Option>)
                                                                                }
                                                                            </Select>
                                                                        </Form.Item>
                                                                    </div>
                                                                    <div>
                                                                        <Form.Item className="common_disabled" label="联行号：" name={[field.name, 'incomeCustomerBankNo']} fieldKey={[field.fieldKey, 'incomeCustomerBankNo']}>
                                                                            <Input disabled style={{width:'150px'}}/>
                                                                        </Form.Item>
                                                                    </div>
                                                                </>
                                                            }
                                                        </td>
                                                        <td key={field.id}>
                                                            <Form.Item className="common_disabled" name={[field.name, 'amount']} fieldKey={[field.fieldKey, 'amount']}>
                                                                <Input disabled style={{width:'150px'}}/>
                                                            </Form.Item>
                                                        </td>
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
                                                        <td key={field.id}>
                                                            <Form.Item className="common_disabled" name={[field.name, 'payStatus']} fieldKey={[field.fieldKey, 'payStatus']}>
                                                                <Input disabled style={{width:'150px'}}/>
                                                            </Form.Item>
                                                        </td>
                                                        <td key={field.id}>
                                                            <Form.Item className="common_disabled">
                                                                {
                                                                    this.state.detail.detailList?
                                                                    <UrlPath url={this.state.detail.detailList[index]}></UrlPath>:
                                                                    null
                                                                }
                                                            </Form.Item>
                                                        </td>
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
                                <Form.Item name="paymentType" label="支付方式：" labelCol={{span: 2}} >
                                    <Radio.Group className="goldRadio">
                                        <Radio value="B_C_DIRECT">银企直连</Radio>
                                        <Radio value="E_BANK）">网银支付</Radio>
                                    </Radio.Group>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item name="applyRemark" label="支付说明：" labelCol={{span: 2}} >
                                    <Input placeholder="请输入不超过50字"/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item name="payPassword" label="交易密码：" rules={[{ required: true, message: '不能为空' }]} labelCol={{span: 2}} >
                                    <Input.Password placeholder="请输入交易密码" style={{wdith:'350px'}}/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item label="OA审批记录：" style={{lineHeight:'40px'}} labelCol={{span: 2}} >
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
                    <Records onRef={ref => this.$Recordsss=ref}/>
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
