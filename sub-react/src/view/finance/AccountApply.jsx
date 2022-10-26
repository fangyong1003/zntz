import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Select, Popconfirm } from 'antd';
import AccountDetail from '@view/finance/AccountDetail.jsx'
import WorkFlowRecord from '@/components/workFlow/WorkFlowRecord.jsx'
import { tableStyleFun, isChinese } from '@public/'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { TextArea } = Input;
const { Option } = Select;
class AccountApply extends Component {
    searchFormRef = React.createRef();
    submitformRef = React.createRef();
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
                width:200,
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
                width:150,
            },
            {
                title: '状态',
                dataIndex: 'statusStr',
                key: 'statusStr',
                width:100,
            },
            {
                title: '操作',
                width:180,
                fixed: 'right',
                render:(text,record,index)=>
                    <div>
                        {
                            ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>:null
                        }
                        {
                            ((record.status==0&&record.hasEditPrivilege==true)||(record.status==2&&record.hasEditPrivilege==true)||(record.status==3&&record.hasEditPrivilege==true)||(record.processTaskType=='START_NODE'&&record.status==1))&&ishasBtn(this.props.location.state,'编辑')?
                                <Button type="link" className="goldLink" size="small" onClick={()=>this.add(2,record)}>编辑</Button>:null
                        }
                        {
                            (record.status=='0'&&record.processTaskType=='START_NODE')&&ishasBtn(this.props.location.state,'终止')?<Button type="link" className="goldLink" size="small" onClick={()=>this.shutDown(record)}>终止</Button>:null
                        }
                        {
                            record.status==0&&ishasBtn(this.props.location.state,'删除')?
                            <Popconfirm
                                title="请确认是否删除数据！"
                                onConfirm={() => this.delete(record)}
                                okText="确 定"
                                cancelText="取 消"
                            >
                                <Button type="link" className="goldLink" size="small">删除</Button>
                            </Popconfirm>:null
                        }
                    </div>
            },
        ],
        loading:false,
        loadings:false,
        listData:[],
        total:0,
        pageNum:1,
        pageSize:10,
        searchTypeOption:[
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
            },],
        typeOption:[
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
        editTitle:'新增',
        payOption:[],
        curtormerOption:[],
        searchCurName:'',
        searchBankName:'',
        bankOption:[],
        changeType:'',
        editBankNo:'',
        editCustomerNo:'',
        bankNameStr:'',
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
	getPayOption = ()=>{
		API.GET(`/${API.ApiPath}/v1/finance/account/beds`).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    payOption:res.data||[],
                })
			}else{
                this.setState({
                    payOption:[],
                })
				message.error(res.msg)
			}
		})
    }
    handleCurSearch = value => {
        API.GET(`/${API.ApiPath}/v1/customer/bank/list/info`,{
            customerName:value,
            customerNature:'INTERNAL',
        }).then(res=>{
            if(res.code=='000000'){
                let singleArr = [];
                (res.data || []).forEach(item=>{
                    if(singleArr.length<=0){
                        singleArr.push(item);
                    }else{
                        let isIncludes = singleArr.find(element=>(item.customerNo==element.customerNo));
                        if(isIncludes==undefined){
                            singleArr.push(item);
                        }
                    }
                })
                this.setState({
                    curtormerOption:singleArr||[],
                    searchCurName:value,
                })
            }else{
                this.setState({
                    curtormerOption:[],
                })
			}
        })
    };
	handleBankSearch = value=>{//银行卡模糊搜索
        if(isChinese(value))return
		API.GET(`/${API.ApiPath}/v1/customer/bank/list`,{fullName:value}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    searchBankName:value,
                    bankOption:res.data||[]
                })
			}else{
                this.setState({
                    bankOption:res.data||[]
                })
			}
		})
    }
	getList = ()=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/account/apply/mine`,{
			pageNum: this.state.pageNum || 1,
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
				message.error(res.msg)
			}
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
        this.$Records.getList(record.processId);
        this.setState({
            showToggle:2,
            rowData:record,
        })
    }
    closeModal = () =>{
        this.setState({
            showToggle:1,
        })
    }
    delete = (record) => {
		API.POST(`/${API.ApiPath}/v1/finance/account/apply/delete`,{
            applyId:record.id,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    pageNum:1,
                },()=>this.getList())
				message.success('操作成功')
			}else{
				message.error(res.msg)
			}
		})
    }
    cancelSubmit = async () => {
        await this.submitformRef.current.resetFields();
        this.setState({
            showToggle:1,
        })
    }

    shutDown =async record =>{
        await this.shutFormRef.current.resetFields();
        this.setState({
            showToggle:7,
            rowData:record,
        })
    }

    submitShut= async () => {
        const values = await this.shutFormRef.current.validateFields();
        API.GET(`/${API.ApiPath}/finance/account/apply/approval/stop`,{
            processId: this.state.rowData.processId,
            remark:values.remark,
        }).then(res=>{
            if(res.code=='000000'){
                message.success(res.msg);
                this.getList();
                this.setState({
                    showToggle:1,
                })
            }else{
                message.error(res.msg);
            }
        })
    }

    curChange = value => {
        this.setState({
            editCustomerNo:value,
        })
    }
    bankChange = (objVal,option) =>{
        this.setState({
            editBankNo:objVal.value,
            bankNameStr:option.name,
        })
        this.submitformRef.current.setFieldsValue({
            bankNo:objVal.value,
        })
    }
    add = async (type,record) => {
        this.getPayOption();
        await this.submitformRef.current.resetFields();
        let title = type==1?'新增':'编辑';
        if(type==2){
            this.submitformRef.current.setFieldsValue({
                operationType:record.operationType,
                type:record.type,
                customerName:record.customerName,
                bankAccountName:record.bankAccountName,
                bankAccountNo:record.bankAccountNo,
                bankName:record.bankName,
                bankNo:record.bankNo,
                bankNameAlias:{
                    label:record.bankName,
                    value:record.bankNo,
                    key:record.bankNo,
                },
                direct:record.direct,
                applyRemark:record.applyRemark,
                operationType:record.operationType,
            })
            this.setState({
                changeType:record.type,
                editBankNo:record.bankNo,
                bankNameStr:record.bankNameAlias,
                editCustomerNo:record.customerNo,
            })
        }
        this.setState({
            showToggle:3,
            editTitle:title,
            rowData:record||'',
        })
    }
    typeChange = value => {
        this.setState({
            changeType:value,
        })
    }
    submitToApply = async () => {
        const values = await this.submitformRef.current.validateFields();
        let id;
        let baseAccountId; 
        let operationType;
        if(this.state.editTitle=='编辑'){
            id = this.state.rowData.id;
            baseAccountId = this.state.rowData.baseAccountId;
            operationType = this.state.rowData.operationType;
        }else if(this.state.editTitle=='新增'){
            id = '';
            baseAccountId = '';
            operationType = 'ADD';
        }
        let bankName = '';
        let bankNameAlias = '';
        if(values.type=='SA'){//证券户
            bankName = values.bankName;
            bankNameAlias = '';
        }else{
            bankNameAlias = this.state.bankNameStr;
            bankName = values.bankNameAlias.label;
        }
        let para = {
            id:id,
            baseAccountId:baseAccountId,
            operationType:operationType,
            type:values.type,
            customerNo:this.state.editCustomerNo,
            bankAccountName:values.bankAccountName,
            bankAccountNo:values.bankAccountNo,
            bankName:bankName,
            bankNo:this.state.editBankNo,
            bankNameAlias:bankNameAlias,
            direct:values.direct,
            applyRemark:values.applyRemark,
        }
        this.setState({
            loadings:true
        })
		API.POST(`/${API.ApiPath}/v1/finance/account/apply/submit`,para).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    showToggle:1,
                    pageNum:1,
                    loadings:false
                },()=>this.getList())
                message.success(res.msg);
			}else{
                this.setState({
                    loadings:false
                })
				message.error(res.msg)
			}
		})
    }
    submitForm = async () => {
        const values = await this.submitformRef.current.validateFields();
        let id; 
        let baseAccountId; 
        let operationType;
        if(this.state.editTitle=='编辑'){
            id = this.state.rowData.id;
            baseAccountId = this.state.rowData.baseAccountId;
            operationType = this.state.rowData.operationType;
        }else if(this.state.editTitle=='新增'){
            id = '';
            baseAccountId = this.state.rowData.baseAccountId;
            operationType = 'ADD';
        }
        let bankName = '';
        let bankNameAlias = '';
        if(values.type=='SA'){//证券户
            bankName = values.bankName;
            bankNameAlias = '';
        }else{
            bankNameAlias = this.state.bankNameStr;
            bankName = values.bankNameAlias.label;
        }
        let para = {
            id:id,
            baseAccountId:baseAccountId,
            operationType:operationType,
            type:values.type,
            customerNo:this.state.editCustomerNo,
            bankAccountName:values.bankAccountName,
            bankAccountNo:values.bankAccountNo,
            bankName:bankName,
            bankNo:this.state.editBankNo,
            bankNameAlias:bankNameAlias,
            direct:values.direct,
            applyRemark:values.applyRemark,
        }
        this.setState({
            loadings:true
        })
		API.POST(`/${API.ApiPath}/v1/finance/account/apply/save`,para).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    showToggle:1,
                    pageNum:1,
                    loadings:false
                },()=>this.getList())
			}else{
                this.setState({
                    loadings:false
                })
				message.error(res.msg)
			}
		})
    }
	render(){
		return (
            <div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Card bordered={false} className="common_cardStyle">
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
                                                this.state.searchTypeOption.map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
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
                                <Col style={{position:'absolute',right:'20px'}}>
                                    <Button onClick={()=>this.add(1)} className="goldBorderBtn" >新增</Button>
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
                    <AccountDetail rowData={this.state.rowData} type={2}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closeModal}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <WorkFlowRecord onRef={ref => this.$Records=ref}/>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">{this.state.editTitle}</p>
                    <Form ref={this.submitformRef} name="newFormValue" onFinish={this.submitForm} className="common_formStyle accountForm">
                        <Row>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="账户类型：" name="type">
                                    <Select onChange={this.typeChange}>
                                        {
                                            (this.state.typeOption || []).map(item=><Option value={item.value.toString()} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="客户：" name="customerName" rules={[{ required: true, message: '不能为空' }]}>
                                    <Select showSearch filterOption={false} onSearch={this.handleCurSearch} value={this.state.searchCurName} onChange={this.curChange}>
                                        {
                                            (this.state.curtormerOption || []).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.customerName}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="户名：" name="bankAccountName" rules={[{ required: true, message: '不能为空' }]}>
                                    <Input placeholder="请输入"/>
                                </Form.Item>
                            </Col>
                            {
                                this.state.changeType!='SA'?(
                                    <>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="银行账号：" name="bankAccountNo" rules={[{ required: true, message: '不能为空' }]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="开户行名称：" name="bankNameAlias" rules={[{ required: true, message: '不能为空' }]}>
                                                <Select showSearch labelInValue filterOption={false} onSearch={this.handleBankSearch} value={this.state.searchBankName} onChange={(value,option)=>this.bankChange(value,option)}>
                                                    {
                                                        (this.state.bankOption || []).map(item=><Option value={item.bankNo} key={item.bankNo} name={item.name}>{item.subbranch}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="开户行行号：" name="bankNo" rules={[{ required: true, message: '不能为空' }]}>
                                                <Input disabled/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="银企支付：" name="direct" rules={[{ required: true, message: '不能为空' }]}>
                                                <Select>
                                                    {
                                                        this.state.payOption.map(item=><Option value={item.shortCode} key={item.shortCode}>{item.fullName}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                    </>
                                ):(
                                    <>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="资金账号：" name="bankAccountNo" rules={[{ required: true, message: '不能为空' }]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="券商名称：" name="bankName" rules={[{ required: true, message: '不能为空' }]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col>
                                    </>
                                )
                            }
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item label="申请说明：" name="applyRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入申请说明" maxLength={200} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelSubmit}>取 消</Button>
                        <Button className="defaultBtn" loading={this.state.loadings} onClick={()=>this.submitForm(1)}>保 存</Button>
                        <Button className="goldBtn" loading={this.state.loadings} onClick={this.submitToApply}>提 交</Button>
                    </div>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==7?'':'none'}`}}>
                    <p className="fullScreenTitle">终止</p>
                    <Form ref={this.shutFormRef} name="shutForm" onFinish={this.submitShut} className="common_formStyle accountForm">
                        <Row>
                            <Col span={24}>
                                <Form.Item label="申请说明：" name="remark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入申请说明" maxLength={500} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelSubmit}>关 闭</Button>
                        <Button className="goldBtn" onClick={this.submitShut}>提 交</Button>
                    </div>
                </div>
			</div>
		)
    }
}
export default withRouter(AccountApply)
