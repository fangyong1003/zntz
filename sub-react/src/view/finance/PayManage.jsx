import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, DatePicker, Card, Tabs, Select, Radio, Modal } from 'antd';
import PayDetail from '@view/finance/PayDetail.jsx'
import PayVerifyDetail from '@view/finance/PayVerifyDetail.jsx'
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx'
import Records from '@/components/workFlow/Records.jsx'
import PayRecord from '@view/finance/PayRecord.jsx'
import moment from 'moment';
import md5 from 'js-md5'
import { tableStyleFun, filterQueryString, dateTime, isChinese } from '@public/'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { TabPane } = Tabs;
const { TextArea } = Input;
const { Option } = Select;
class PayManage extends Component {
    searchFormRef = React.createRef()
    searchFormRefs = React.createRef()
    searchFormRefss = React.createRef()
    payFormRef = React.createRef()
    repayFormRef = React.createRef()
    pwdFormRef = React.createRef()
    state = {
        waitPay: [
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
                dataIndex: 'overTime',
                key: 'overTime',
                width:180,
                render:(text,record,index)=>dateTime(record.overTime)
            },
            {
                title: '支付时间',
                dataIndex: 'payTime',
                key: 'payTime',
                width:180,
                render:(text,record,index)=>dateTime(record.payTime)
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
                    {
                        ishasBtn(this.props.location.state,'支付')&&record.status==0?<Button type="link" className="goldLink" size="small" onClick={()=>this.toPay(record,1)}>支付</Button>:null
                    }
                    {
                        record.approvalPermission&&record.status==1&&ishasBtn(this.props.location.state,'审批')?<Button type="link" className="goldLink" size="small" onClick={()=>this.toVerify(record)}>审批</Button>:null
                    }
                    {
                        ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>:null
                    }
                    
                </>
            },
        ],
        paieing: [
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
                title: '支付时间',
                dataIndex: 'payTime',
                key: 'payTime',
                width:180,
                render:(text,record,index)=>dateTime(record.payTime)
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
                    {
                        ishasBtn(this.props.location.state,'再次支付')&&(record.payStatus==1||record.payStatus==3)?<Button type="link" className="goldLink" size="small" onClick={()=>this.toPay(record,2)}>再次支付</Button>:null
                    }
                    {
                        ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>:null
                    }
                    
                </>
            },
        ],
        paied: [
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
                title: '应付支付金额（元）',
                dataIndex: 'totalAmount',
                key: 'totalAmount',
                width:150,
            },
            {
                title: '实际支付金额（元）',
                dataIndex: 'realTotalAmount',
                key: 'realTotalAmount',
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
                dataIndex: 'overTime',
                key: 'overTime',
                width:180,
                render:(text,record,index)=>dateTime(record.overTime)
            },
            {
                title: '支付时间',
                dataIndex: 'payTime',
                key: 'payTime',
                width:180,
                render:(text,record,index)=>dateTime(record.payTime)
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
            payStatus:'',
            status:'',
        },
        showToggle:1,
        rowData:'',
        detail:'',
        bankOption:[],
        visible:false,
        tabStatus:0,
        searchBankName:[],
        curtormerOptions:[],
        curtormerOptionSingles:[],
        searchCurNames:[],
        accountOption:[],
        typeArr:[],
        directArr:[],
        purposeArr:[],
        incomCurtormerOptions:[],
        verifyDetail:[],
        visibles:false,
        btnLoading:false,
        expendTag:[],
        incomeCustomerAccountTag:[],
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
    openRecords = e=> {
        e.stopPropagation();
        if(this.state.rowData.processId!=''&&this.state.rowData.processId!=undefined){
            this.$RecordDetail.getList(this.state.rowData.processId);
        }
        this.setState({
            visibles:true,
        })
    }
    closeRecords = () => {
        this.setState({
            visibles:false,
        })
    }
    onpenVerify = ()=> {
        let para = this.state.rowData;
        API.GET(`/${API.ApiPath}/v1/finance/payment/history/list`,{paymentId:para.id}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    verifyDetail:res.data,
                })
			}else{
                this.setState({
                    verifyDetail:res.data,
                })
			}
		})
        this.setState({
            showToggle:6
        })
    }
    closeVerifyDetail = ()=> {
        this.setState({
            showToggle:2
        })
    }
    bankChanges = async (value,option,index) => {
        if(this.state.showToggle==4){
            var values = await this.payFormRef.current.getFieldsValue('detailList');
        }else if(this.state.showToggle==5){
            var values = await this.repayFormRef.current.getFieldsValue('detailList');
        }
        this.state.directArr[index] = option.direct;
        if(option.direct=='NODIRECT'){
            values.detailList[index].paymentType = 'E_BANK';
            this.state.typeArr[index] = 'E_BANK';
        }else{
            values.detailList[index].paymentType = 'B_C_DIRECT';
            this.state.typeArr[index] = 'B_C_DIRECT';
        }
        values.detailList[index].toPublic = '';
        values.detailList[index].identicalBank = '';
        values.detailList[index].payPurpose = '';
        values.detailList[index].payTime = '';
        values.detailList[index].purposeRemark = '';

        values.detailList[index].expendAccountName = option.bankAccountName;
        values.detailList[index].expendBankName = option.bankName;
        if(this.state.showToggle==4){
            await this.payFormRef.current.setFieldsValue(values);
        }else if(this.state.showToggle==5){
            await this.repayFormRef.current.setFieldsValue(values);
        }
        this.setState({
            typeArr:this.state.typeArr,
            directArr:this.state.directArr,
        })
    }
    curChange = async (value,option,index) => {
        this.setState({
            typeArr:[],
            directArr:[],
            purposeArr:[],
        })
        if(this.state.showToggle==4){
            var values = await this.payFormRef.current.getFieldsValue('detailList');
        }else if(this.state.showToggle==5){
            var values = await this.repayFormRef.current.getFieldsValue('detailList');
        }
        values.detailList[index].paymentType = '';
        values.detailList[index].toPublic = '';
        values.detailList[index].identicalBank = '';
        values.detailList[index].payPurpose = '';
        values.detailList[index].payTime = '';
        values.detailList[index].purposeRemark = '';
        values.detailList[index].expendAccountName = '';
        values.detailList[index].expendCustomerBankId = '';
        values.detailList[index].expendBankName = '';
        if(this.state.showToggle==4){
            await this.payFormRef.current.setFieldsValue(values);
        }else if(this.state.showToggle==5){
            await this.repayFormRef.current.setFieldsValue(values);
        }
		API.POST(`/${API.ApiPath}/v1/finance/account/list`,{customerNo:option.value}).then(async res=>{
            if(res.code=='000000'){
                if(Array.isArray(res.data.list)&&res.data.list.length>0){
                    if(this.state.detail.detailList[index].expendCustomerBankId){
                        var obj = res.data.list.find(item=>item.id==this.state.detail.detailList[index].expendCustomerBankId);
                        this.state.directArr[index] = obj.direct;
                        this.setState({
                            directArr:this.state.directArr,
                        })
                    }
                    this.state.accountOption[index] = res.data.list || [];
                    this.setState({
                        accountOption:this.state.accountOption,
                    })
                }else{
                    this.state.accountOption[index] = [];
                    this.setState({
                        accountOption:this.state.accountOption,
                    })
                }
			}else{
                this.setState({
                    accountOption:this.state.accountOption,
                })
			}
		})
    } 
    handleCurSearchs = (value,index) => {
		API.GET(`/${API.ApiPath}/v1/customer/bank/list/info`,{
            customerName:value,
            customerNature:'',
        }).then(res=>{
            if(res.code=='000000'){
                this.state.curtormerOptions[index] = res.data || [];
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
                this.state.curtormerOptionSingles[index] = singleArr || [];
                this.state.searchCurNames[index] = value;
                this.setState({
                    curtormerOptions:this.state.curtormerOptions,
                    curtormerOptionSingles:this.state.curtormerOptionSingles,
                    searchCurNames:this.state.searchCurNames,
                })
                
			}else{
                this.setState({
                    curtormerOptions:this.state.curtormerOptions,
                    curtormerOptionSingles:this.state.curtormerOptionSingles,
                    searchCurNames:this.state.searchCurNames,
                })
			}
		})
    }
    handleCurSearch = (value,index) => {
		API.GET(`/${API.ApiPath}/v1/customer/bank/list/info`,{
            customerName:value,
            customerNature:'',
        }).then(res=>{
            if(res.code=='000000'){
                this.state.incomCurtormerOptions[index] = res.data;
                let detailObj = this.state.detail.detailList[index]?this.state.detail.detailList[index]:'';
                let resObj = (res.data||[]).find(item=>detailObj.incomeCustomerBankId==item.id);
                if(resObj.bankAccountName==detailObj.incomeAccountName&&resObj.bankAccountNo==detailObj.incomeAccountNo&&resObj.bankName==detailObj.incomeBankName&&resObj.bankNo==detailObj.incomeBankNo){
                    this.state.expendTag[index] = false;
                }else{
                    this.state.expendTag[index] = true;
                }
                this.setState({
                    expendTag:this.state.expendTag,
                    incomCurtormerOptions:this.state.incomCurtormerOptions,
                })
			}else{
                this.setState({
                    expendTag:this.state.expendTag,
                    incomCurtormerOptions:this.state.incomCurtormerOptions,
                })
			}
		})
    }
    updateAccount = async index => {
        if(this.state.showToggle==4){
            var values = await this.payFormRef.current.getFieldsValue('detailList');
        }else if(this.state.showToggle==5){
            var values = await this.repayFormRef.current.getFieldsValue('detailList');
        }
        let incomeFindObj = this.state.incomCurtormerOptions[index].find(item=>values.detailList[index].incomeCustomerBankId==item.id);
        values.detailList[index].incomeAccountName = incomeFindObj.bankAccountName;
        values.detailList[index].incomeAccountNo = incomeFindObj.bankAccountNo;
        values.detailList[index].incomeBankName = incomeFindObj.bankName;
        values.detailList[index].incomeBankNo = incomeFindObj.bankNo;
        this.state.incomeCustomerAccountTag[index] = true;
        this.setState({
            incomeCustomerAccountTag:this.state.incomeCustomerAccountTag
        })
        if(this.state.showToggle==4){
            await this.payFormRef.current.setFieldsValue(values);
        }else if(this.state.showToggle==5){
            await this.repayFormRef.current.setFieldsValue(values);
        }

    }
    bankChange = async (value,option,index) =>{
        if(this.state.showToggle==4){
            var values = await this.payFormRef.current.getFieldsValue('detailList');
        }else if(this.state.showToggle==5){
            var values = await this.repayFormRef.current.getFieldsValue('detailList');
        }
        values.detailList[index].incomeBankNo = option.value;
        if(this.state.showToggle==4){
            await this.payFormRef.current.setFieldsValue(values);
        }else if(this.state.showToggle==5){
            await this.repayFormRef.current.setFieldsValue(values);
        }
    }
    handleBankSearch = (value,index) => {//银行卡模糊搜索
        if(isChinese(value))return
		API.GET(`/${API.ApiPath}/v1/customer/bank/list`,{fullName:value}).then(res=>{
            if(res.code=='000000'){
                this.state.bankOption[index] = res.data||[];
                this.state.searchBankName[index] = value;
                this.setState({
                    searchBankName:this.state.searchBankName,
                    bankOption:this.state.bankOption
                })
			}else{
                this.state.bankOption[index] = [];
                this.setState({
                    searchBankName:this.state.searchBankName,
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
            payStatus:this.state.searchFormValue.payStatus,
            viewTabCode:this.state.tabStatus,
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
        if(this.state.tabStatus==0){
            var values = await this.searchFormRef.current.getFieldsValue('searchform')
        }else if(this.state.tabStatus==1){
            var values = await this.searchFormRefs.current.getFieldsValue('searchform')
        }else if(this.state.tabStatus==2){
            var values = await this.searchFormRefss.current.getFieldsValue('searchform')
        }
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
            payStatus:'',
            status:'',
        }
        if(this.state.tabStatus==0){
            this.searchFormRef.current.resetFields();
        }else if(this.state.tabStatus==1){
            this.searchFormRefs.current.resetFields();
        }else if(this.state.tabStatus==2){
            this.searchFormRefss.current.resetFields();
        }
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
        },()=>{
            if(record.processId!=''&&record.processId!=undefined){
                this.$Records.getList(record.processId);
            }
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
    toVerify = async record => {
        this.setState({
            rowData:record,
            showToggle:3,
        },()=>{
            if(record.processId!=''&&record.processId!=undefined){
                this.$Recordss.getList(record.processId);
            }
        })
        await this.pwdFormRef.current.resetFields()
        API.GET(`/${API.ApiPath}/v1/finance/payment/view/id`,{paymentId:record.id}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    detail:res.data,
                })
            }else{
                message.error(res.msg)
            }
        })
        this.$WorkflowVerify.getWorkflowData(record);
    }
    closePay = () => {
        this.setState({
            showToggle:1,
        })
    }
    toPay = async (record,type) => {
        if(this.state.showToggle==4){
            await this.payFormRef.current.resetFields();
        }else if(this.state.showToggle==5){
            await this.repayFormRef.current.resetFields();
        }
        this.setState({
            searchCurNames:[],
            rowData:record,
            showToggle:type==1?4:5,
            typeArr:[],
            directArr:[],
            purposeArr:[],
            expendTag:[],
            incomeCustomerAccountTag:[],
        },()=>{
            if(this.state.showToggle==4){
                if(record.processId!=''&&record.processId!=undefined){
                    this.$Recordsss.getList(record.processId);
                }
            }else if(this.state.showToggle==5){
                if(record.processId!=''&&record.processId!=undefined){
                    this.$Recordssss.getList(record.processId);
                }
            }
        })
        API.GET(`/${API.ApiPath}/v1/finance/payment/view/id`,{paymentId:record.id}).then(async res=>{
            if(res.code=='000000'){
                let detailList = JSON.parse(JSON.stringify(res.data.detailList)) || [];
                this.setState({
                    detail:res.data,
                })
                if(this.state.showToggle==4){
                    await this.payFormRef.current.setFieldsValue({detailList:detailList});
                }else if(this.state.showToggle==5){
                    await this.repayFormRef.current.setFieldsValue({detailList:detailList});
                }
                var typeArr = [];
                var purposeArr = [];
                await (res.data.detailList || []).forEach(async (element,index) => {
                    typeArr[index] = element.paymentType;
                    if(element.payPurpose!='服务费'&&element.payPurpose!='往来款'&&element.payPurpose!='报销款'&&element.payPurpose!='业务费'&&element.payPurpose!='租赁费'&&element.payPurpose!='水电费'&&element.payPurpose!=''&&element.payPurpose!=undefined){
                        purposeArr[index] = true;
                        detailList[index].purposeRemark = element.payPurpose;
                    }
                    detailList[index].payTime = moment(element.payTime);
                    this.handleCurSearchs(element.expendCustomerName, index);
                    this.handleCurSearch(element.incomeCustomerName, index);
                    this.handleBankSearch(element.incomeBankName, index);
                    await this.curChange(element.expendCustomerName,{value:element.expendCustomerNo},index);
                });
                if(this.state.showToggle==4){
                    await this.payFormRef.current.setFieldsValue({detailList:detailList});
                }else if(this.state.showToggle==5){
                    await this.repayFormRef.current.setFieldsValue({detailList:detailList});
                }
                this.setState({
                    typeArr:typeArr,
                    purposeArr:purposeArr,
                })
            }else{
                message.error(res.msg)
            }
        })
    }
    isChinese = s => {
        var patrn= /[\u4E00-\u9FA5]|[\uFE30-\uFFA0]/gi;
        if(!patrn.exec(s)){
            return false;
        }else{
            return true;
        }
    }
    submitPay = async () => {//支付
        if(this.state.showToggle==4){
            var values = await this.payFormRef.current.validateFields();
        }else if(this.state.showToggle==5){
            var values = await this.repayFormRef.current.validateFields();
        }
        let para = JSON.parse(JSON.stringify(values));
        let arr = [];
        para.id = this.state.rowData.id;
        para.payPassword = md5(values.payPassword);
        if(this.state.rowData.processTaskType=='START_NODE'){//退回
            API.GET(`/${API.ApiPath}/v1/approval/common/use/apply/process`,{processId:this.state.rowData.processId}).then(async res=>{
                if(res.code=='000000'){
                    let verifyData = {
                        processId: this.state.rowData.processId,
                        executeType: res.data.executeType,
                        executeId: res.data.executeId,
                    }
                    (values.detailList || []).forEach((element,index)=>{
                        let payStatus = this.state.detail.detailList[index]?this.state.detail.detailList[index].payStatus:'';
                        if(payStatus!=2){
                            let expendFindObj = this.state.accountOption[index].find(item=>element.expendCustomerBankId==item.id);
                            let expendCustomerAccountTag = true;
                            let incomeCustomerAccountTag = true;
                            // 用款账户
                            if(expendFindObj){
                                if(expendFindObj.bankAccountName!=element.expendAccountName||
                                    expendFindObj.bankAccountNo!=(element.expendCustomerBankId?element.expendCustomerBankId.label:'')||
                                    expendFindObj.bankName!=element.expendBankName||
                                    expendFindObj.bankNo!=element.expendBankNo)
                                {
                                    expendCustomerAccountTag = true;
                                }else{
                                    expendCustomerAccountTag = false;
                                }
                            }
                            // 收款账户
                            if(this.state.incomeCustomerAccountTag[index]){
                                incomeCustomerAccountTag = true;
                            }else{
                                incomeCustomerAccountTag = false;
                            }
                            let newIncomeBankName = '';
                            if(this.state.detail.sourceChannel=='OA_FINANCE_EXPENSE'&&this.isChinese(element.incomeBankName)==false){//OA并且非中文
                                newIncomeBankName = this.state.bankOption[index].find((elements=>elements.lineNumber==element.incomeBankName))?this.state.bankOption[index].find((elements=>elements.lineNumber==element.incomeBankName)).branchAlias:'';
                            }
                            if(this.state.detail.sourceChannel!='OA_FINANCE_EXPENSE'||this.isChinese(element.incomeBankName)==true){//非OA或中文
                                newIncomeBankName = element.incomeBankName;
                            }
                            arr.push({
                                processId:verifyData.processId,
                                executeType:verifyData.executeType,
                                executeId:verifyData.executeId,
    
                                id:this.state.detail.detailList[index].id,
                                paymentId:this.state.rowData.id,
                                expendCustomerNo:element.expendCustomerNo,
                                expendCustomerName:element.expendCustomerName,
                                expendCustomerBankId:element.expendCustomerBankId,
                                
                                expendCustomerAccountTag:expendCustomerAccountTag,
            
                                incomeBankName:newIncomeBankName,
                                incomeBankNo:element.incomeBankNo,
            
                                incomeAccountName:element.incomeAccountName,
                                incomeAccountNo:element.incomeAccountNo,
                                incomeCustomerBankId:element.incomeCustomerBankId,
                                incomeCustomerAccountTag:incomeCustomerAccountTag,
                                
                                toPublic:element.toPublic,
                                identicalBank:element.identicalBank,
                                payPurpose:element.payPurpose.includes('其他')?element.purposeRemark:element.payPurpose,
                                payTime:element.payTime?moment(element.payTime).valueOf():'',
                                paymentType:element.paymentType,
                            })
                        }
                    })
                    para.detailList = arr;
                    API.POST(`/${API.ApiPath}/v1/finance/payment/submit`,para).then(res=>{
                        this.setState({
                            btnLoading:true
                        })
                        if(res.code=='000000'){
                            message.success(res.msg);
                            this.setState({
                                showToggle:1,
                                pageNum:1,
                                btnLoading:false,
                            },()=>this.getList())
                        }else{
                            this.setState({
                                btnLoading:false
                            })
                            message.error(res.msg)
                        }
                    })
                }else{
                    message.error(res.msg)
                }
            })
        }else{//正常
            (values.detailList || []).forEach((element,index)=>{
                let payStatus = this.state.detail.detailList[index]?this.state.detail.detailList[index].payStatus:'';
                if(payStatus!=2){
                    let expendFindObj = this.state.accountOption[index].find(item=>element.expendCustomerBankId==item.id);
                    let expendCustomerAccountTag = true;
                    let incomeCustomerAccountTag = true;
                    // 用款账户
                    if(expendFindObj){
                        if(expendFindObj.bankAccountName!=element.expendAccountName||
                            expendFindObj.bankAccountNo!=(element.expendCustomerBankId?element.expendCustomerBankId.label:'')||
                            expendFindObj.bankName!=element.expendBankName||
                            expendFindObj.bankNo!=element.expendBankNo)
                        {
                            expendCustomerAccountTag = true;
                        }else{
                            expendCustomerAccountTag = false;
                        }
                    }
                    // 收款账户
                    if(this.state.incomeCustomerAccountTag[index]){
                        incomeCustomerAccountTag = true;
                    }else{
                        incomeCustomerAccountTag = false;
                    }
                    let newIncomeBankName = '';
                    if(this.state.detail.sourceChannel=='OA_FINANCE_EXPENSE'&&this.isChinese(element.incomeBankName)==false){//OA并且非中文
                        newIncomeBankName = this.state.bankOption[index].find((elements=>elements.lineNumber==element.incomeBankName))?this.state.bankOption[index].find((elements=>elements.lineNumber==element.incomeBankName)).branchAlias:'';
                    }
                    if(this.state.detail.sourceChannel!='OA_FINANCE_EXPENSE'||this.isChinese(element.incomeBankName)==true){//非OA或中文
                        newIncomeBankName = element.incomeBankName;
                    }
                    arr.push({
                        id:this.state.detail.detailList[index].id,
                        paymentId:this.state.rowData.id,
                        expendCustomerNo:element.expendCustomerNo,
                        expendCustomerName:element.expendCustomerName,
                        expendCustomerBankId:element.expendCustomerBankId,
                        
                        expendCustomerAccountTag:expendCustomerAccountTag,

                        incomeBankName:newIncomeBankName,
                        incomeBankNo:element.incomeBankNo,

                        incomeAccountName:element.incomeAccountName,
                        incomeAccountNo:element.incomeAccountNo,
                        incomeCustomerBankId:element.incomeCustomerBankId,
                        incomeCustomerAccountTag:incomeCustomerAccountTag,
                        
                        toPublic:element.toPublic,
                        identicalBank:element.identicalBank,
                        payPurpose:element.payPurpose.includes('其他')?element.purposeRemark:element.payPurpose,
                        payTime:element.payTime?moment(element.payTime).valueOf():'',
                        paymentType:element.paymentType,
                    })
                }
            })
            para.detailList = arr;
            API.POST(`/${API.ApiPath}/v1/finance/payment/submit`,para).then(res=>{
                this.setState({
                    btnLoading:true
                })
                if(res.code=='000000'){
                    message.success(res.msg);
                    this.setState({
                        showToggle:1,
                        pageNum:1,
                        btnLoading:false,
                    },()=>this.getList())
                }else{
                    this.setState({
                        btnLoading:false
                    })
                    message.error(res.msg)
                }
            })
        }
    }
    submitVerify = async () => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        const pwdVal = await this.pwdFormRef.current.validateFields();
        verifyData.paymentId = this.state.rowData.id;
        verifyData.payPassword = md5(pwdVal.payPassword);
		API.POST(`/${API.ApiPath}/v1/finance/payment/approval`,verifyData).then(res=>{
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
    typeChange = async (e,index) => {
        if(this.state.showToggle==4){
            var values = await this.payFormRef.current.getFieldsValue('detailList');
        }else if(this.state.showToggle==5){
            var values = await this.repayFormRef.current.getFieldsValue('detailList');
        }
        values.detailList[index].toPublic = '';
        values.detailList[index].identicalBank = '';
        values.detailList[index].payPurpose = '';
        values.detailList[index].payTime = '';
        values.detailList[index].purposeRemark = '';        
        if(this.state.showToggle==4){
            this.payFormRef.current.setFieldsValue(values);
        }else if(this.state.showToggle==5){
            this.repayFormRef.current.setFieldsValue(values);
        }
        this.state.typeArr[index] = e.target.value;
        this.state.purposeArr[index] = false;
        this.setState({
            typeArr:this.state.typeArr,
            purposeArr:this.state.purposeArr,
        })
    }
    purposeChange = async (value,index) => {
        if(this.state.showToggle==4){
            var values = await this.payFormRef.current.getFieldsValue('detailList');
        }else if(this.state.showToggle==5){
            var values = await this.repayFormRef.current.getFieldsValue('detailList');
        }
        values.detailList[index].purposeRemark = '';        
        if(this.state.showToggle==4){
            this.payFormRef.current.setFieldsValue(values);
        }else if(this.state.showToggle==5){
            this.repayFormRef.current.setFieldsValue(values);
        }
        if(values.detailList[index].payPurpose.includes('其他')){
            this.state.purposeArr[index] = true;
        }else{
            this.state.purposeArr[index] = false;
        }
        this.setState({
            purposeArr:this.state.purposeArr,
        })
    }
    tabCallBack = async key => {
        let clearForm = {
            searchName:'',
            payStatus:'',
            status:'',
        }
        if(this.state.tabStatus==0){
            await this.searchFormRef.current.resetFields();
        }else if(this.state.tabStatus==1){
            await this.searchFormRefs.current.resetFields();
        }else if(this.state.tabStatus==2){
            await this.searchFormRefss.current.resetFields();
        }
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
            wrapperCol:{ span: 0 },
        };
        const userInfo = JSON.parse(window.localStorage.getItem('user'));
        const fileList = this.state.detail.voucher?this.state.detail.voucher:'';
		return (
			<div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Tabs defaultActiveKey="0" onChange={this.tabCallBack} className="common_tab_card">
                        <TabPane tab="待支付" key="0">
                            <Card bordered={false}  style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                        <Col>
                                            <Form.Item name="searchName">
                                                <Input placeholder="请输入单据编号/创建人查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="status" label="支付状态：">
                                                <Select allowClear={true}>
                                                    <Option value="" key="">全部</Option>
                                                    <Option value='0' key='0'>待提交</Option>
                                                    <Option value='1' key='1'>审批中</Option>
                                                    <Option value='3' key='3'>审批不通过</Option>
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
                                        <Table rowKey={e => e.id} className="common_table" columns={this.state.waitPay} dataSource={this.state.listData} pagination={false} scroll={{ x: 1500 }} rowClassName={(record, index) => tableStyleFun(index)}/>
                                    </Spin>
                                </Col>
                            </Row>
                            <Row style={{textAlign:'right',padding:'0 20px'}}>
                                <Col span={24}>
                                    <Pagination showTotal={total=>`共${total}条`} defaultCurrent={1} current={this.state.pageNum} total={this.state.total} pageSize={this.state.pageSize} showSizeChanger={false} onChange={this.pageChange}/>                    
                                </Col>
                            </Row>
                        </TabPane>
                        <TabPane tab="支付中" key="1">
                            <Card bordered={false}  style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRefs} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                        <Col>
                                            <Form.Item name="searchName">
                                                <Input placeholder="请输入单据编号/创建人查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="payStatus" label="支付状态：">
                                                <Select allowClear={true}>
                                                    <Option value="" key="">全部</Option>
                                                    <Option value='0' key='0'>支付中</Option>
                                                    <Option value='1' key='1'>部分成功</Option>
                                                    <Option value='3' key='3'>支付失败</Option>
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
                                        <Table rowKey={e => e.id} className="common_table" columns={this.state.paieing} dataSource={this.state.listData} pagination={false} scroll={{ x: 1500 }} rowClassName={(record, index) => tableStyleFun(index)}/>
                                    </Spin>
                                </Col>
                            </Row>
                            <Row style={{textAlign:'right',padding:'0 20px'}}>
                                <Col span={24}>
                                    <Pagination showTotal={total=>`共${total}条`} defaultCurrent={1} current={this.state.pageNum} total={this.state.total} pageSize={this.state.pageSize} showSizeChanger={false} onChange={this.pageChange}/>                    
                                </Col>
                            </Row>
                        </TabPane>
                        <TabPane tab="支付成功" key="2">
                            <Card bordered={false}  style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRefss} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                        <Col>
                                            <Form.Item name="searchName">
                                                <Input placeholder="请输入单据编号/创建人查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="payStatus" label="支付状态：">
                                                <Select allowClear={true}>
                                                    <Option value="" key="">全部</Option>
                                                    <Option value='2' key='2'>支付成功</Option>
                                                    <Option value='-1' key='-1'>取消支付</Option>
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
                                        <Table rowKey={e => e.id} className="common_table" columns={this.state.paied} dataSource={this.state.listData} pagination={false} scroll={{ x: 1500 }} rowClassName={(record, index) => tableStyleFun(index)}/>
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
                    <p className="fullScreenTitle" style={{position:'relative'}}>
                        <span>查看</span>
                        <span style={{position:'absolute',right:'50px',fontSize:'14px',color:'#7B7D86'}}>{this.state.rowData.sourceChannel=='OA_FINANCE_EXPENSE'?'OA用款审批单':''}</span>
                    </p>
                    <PayDetail detailMsg={this.state.detail} keyStatus={this.state.tabStatus} open={this.onpenVerify}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closeLook}>关 闭</Button>
                    </div>
                    {
                        this.state.rowData.processId!=''&&this.state.rowData.processId!=undefined?
                        <>
                            <p className="fullScreenTitle">审批记录</p>
                            <Records onRef={ref => this.$Records=ref}/>
                        </>
                        :null
                    }
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle" style={{position:'relative'}}>
                        <span>审批</span>
                        <span style={{position:'absolute',right:'50px',fontSize:'14px',color:'#7B7D86'}}>{this.state.rowData.sourceChannel=='OA_FINANCE_EXPENSE'?'OA用款审批单':''}</span>
                    </p>
                    <PayDetail detailMsg={this.state.detail} open={this.onpenVerify}/>
                    <Form ref={this.pwdFormRef} {...layout} labelAlign="right" name="pwdForm" onFinish={this.pwdPay} initialValues={{type:''}} className="common_formStyle" style={{marginTop:'20px'}}>
                        <Row>
                            <Col span={24}>
                                <Form.Item name="payPassword" label="交易密码：" rules={[{ required: true, message: '不能为空' }]} labelCol={{span: 2}} className="pwdLabel">
                                    <Input.Password placeholder="请输入交易密码" style={{wdith:'350px'}}/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <WorkflowVerify rowData={this.state.rowData} onRef={ref => this.$WorkflowVerify=ref}/>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.closeVerify}>取 消</Button>
                        <Button className="goldBtn" onClick={this.submitVerify}>确 认</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <Records onRef={ref => this.$Recordss=ref}/>
                </div>
                {/* 正常支付 */}
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==4?'':'none'}`}}>
                    <p className="fullScreenTitle" style={{position:'relative'}}>
                        <span>支付</span>
                        <span style={{position:'absolute',right:'50px',fontSize:'14px',color:'#7B7D86'}}>{this.state.rowData.sourceChannel=='OA_FINANCE_EXPENSE'?'OA用款审批单':''}</span>
                    </p>
                    <table className="commonTable">
                        <tbody>
                            <tr>
                                <td>流程名称</td>
                                <td>{this.state.detail.title}</td>
                                <td>发起人</td>
                                <td>{userInfo.name}</td>
                            </tr>
                            <tr>
                                <td>发起部门</td>
                                <td>{userInfo.deptName}</td>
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
                                        (fileList?fileList.split(','):[]).map(item=><Button type="link" href={item} target="blank" className="goldLink" key={item}>{filterQueryString(item)}</Button>)
                                    }
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <Form autoComplete="off" ref={this.payFormRef} {...layout} labelAlign="right" name="payForm" onFinish={this.submitPay} initialValues={{type:''}} className="common_formStyle" style={{marginTop:'20px'}}>
                        <table className="longTable">
                            <tbody>
                                <tr className="tabTitle">
                                    <td colSpan={6}>账户信息</td>
                                </tr>
                                <tr>
                                    <td style={{minWidth:'250px'}}>用款单位</td>
                                    <td style={{minWidth:'250px'}}>收款单位</td>
                                    <td style={{width:'150px'}}>用款金额（元）</td>
                                    <td style={{width:'150px'}}>支付方式</td>
                                    <td style={{minWidth:'230px'}}>支付性质</td>
                                </tr>
                                <Form.List name="detailList">
                                    {(fields, { add, remove }) => (
                                        <>
                                        {fields.map((field,index) => (
                                            <tr key={index}>
                                                <td key={field.id}>
                                                    <div>
                                                    <Form.Item className="common_disabled" label="客户名称：" name={[field.name, 'expendCustomerNo']} fieldKey={[field.fieldKey, 'expendCustomerNo']} rules={[{ required: true, message: '不能为空' }]}>
                                                            <Select showSearch filterOption={false} onSearch={value=>this.handleCurSearchs(value,index)} value={this.state.searchCurNames[index]} style={{width:'100%'}} onChange={(value,option)=>this.curChange(value,option,index)} disabled={this.state.detail.sourceChannel=='CREDIT_FINANCE_EXPENSE'?true:false}>
                                                                {
                                                                    (this.state.curtormerOptionSingles[index]||[]).map(item=><Option value={item.customerNo} key={item.id}>{item.customerName}</Option>)
                                                                }
                                                            </Select>
                                                        </Form.Item>
                                                    </div>
                                                    <div>
                                                        <Form.Item className="common_disabled" label="银行账号：" name={[field.name, 'expendCustomerBankId']} fieldKey={[field.fieldKey, 'expendCustomerBankId']} rules={[{ required: true, message: '不能为空' }]}>
                                                            <Select filterOption={false} onChange={(value,option)=>this.bankChanges(value,option,index)} style={{width:'100%'}}>
                                                                {
                                                                    (this.state.accountOption[index] || []).map(item=><Option value={item.id} key={item.id} bankAccountName={item.bankAccountName} bankName={item.bankName} direct={item.direct}>{item.bankAccountNo}</Option>)
                                                                }
                                                            </Select>
                                                        </Form.Item>
                                                    </div>
                                                    <div>
                                                        <Form.Item className="common_disabled" label="银行户名：" name={[field.name, 'expendAccountName']} fieldKey={[field.fieldKey, 'expendAccountName']}>
                                                            <Input disabled style={{width:'100%'}}/>
                                                        </Form.Item>
                                                    </div>
                                                    <div>
                                                        <Form.Item className="common_disabled" label="银行名称：" name={[field.name, 'expendBankName']} fieldKey={[field.fieldKey, 'expendBankName']}>
                                                            <Input disabled style={{width:'100%'}}/>
                                                        </Form.Item>
                                                    </div>
                                                </td>
                                                <td key={field.id}>
                                                    <div>
                                                        <Form.Item className="common_disabled" label="客户名称：" name={[field.name, 'incomeCustomerName']} fieldKey={[field.fieldKey, 'incomeCustomerName']}>
                                                            <Input disabled style={{width:'100%'}}/>
                                                        </Form.Item>
                                                    </div>
                                                    {this.state.detail.sourceChannel!='OA_FINANCE_EXPENSE'?
                                                        <>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行户名：" name={[field.name, 'incomeAccountName']} fieldKey={[field.fieldKey, 'incomeAccountName']}>
                                                                    <Input disabled style={{width:'100%'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行账号：" name={[field.name, 'incomeAccountNo']} fieldKey={[field.fieldKey, 'incomeAccountNo']}>
                                                                    <Input disabled style={{width:'100%'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行名称：" name={[field.name, 'incomeBankName']} fieldKey={[field.fieldKey, 'incomeBankName']}>
                                                                    <Input disabled style={{width:'100%'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div style={{position:"relative"}}>
                                                                <Form.Item className="common_disabled" label="银行行号：" name={[field.name, 'incomeBankNo']} fieldKey={[field.fieldKey, 'incomeBankNo']}>
                                                                    <Input disabled style={{width:'100%'}}/>
                                                                </Form.Item>
                                                                {
                                                                    this.state.expendTag[index]?<Button type="link" className="goldLink" style={{position:'absolute',right:'5px',top:'5px'}} onClick={e=>this.updateAccount(index)}>更新</Button>:null
                                                                }
                                                            </div>
                                                        </>
                                                        :<>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行户名：" name={[field.name, 'incomeAccountName']} fieldKey={[field.fieldKey, 'incomeAccountName']}>
                                                                    <Input style={{width:'100%',border:'1px solid #DCDFE6',marginBottom:'5px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行账号：" name={[field.name, 'incomeAccountNo']} fieldKey={[field.fieldKey, 'incomeAccountNo']}>
                                                                    <Input style={{width:'100%',border:'1px solid #DCDFE6',marginBottom:'5px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行名称：" name={[field.name, 'incomeBankName']} fieldKey={[field.fieldKey, 'incomeBankName']} rules={[{ required: true, message: '不能为空' }]}>
                                                                    <Select showSearch filterOption={false} onSearch={value=>this.handleBankSearch(value,index)} value={this.state.searchBankName[index]} onChange={(value,option)=>this.bankChange(value,option,index)} style={{width:'100%'}}>
                                                                        {
                                                                            (this.state.bankOption[index] || []).map(item=><Option value={item.lineNumber} key={item.lineNumber}>{item.branchAlias}</Option>)
                                                                        }
                                                                    </Select>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行行号：" name={[field.name, 'incomeBankNo']} fieldKey={[field.fieldKey, 'incomeBankNo']} rules={[{ required: true, message: '不能为空' }]}>
                                                                    <Input disabled style={{width:'100%'}}/>
                                                                </Form.Item>
                                                            </div>
                                                        </>
                                                    }
                                                </td>
                                                <td key={field.id}>
                                                    <Form.Item className="common_disabled" name={[field.name, 'amount']} fieldKey={[field.fieldKey, 'amount']} rules={[{ required: true, message: '不能为空' }]}>
                                                        <Input disabled style={{width:'100%'}}/>
                                                    </Form.Item>
                                                </td>      
                                                <td key={field.id}>
                                                    <Form.Item className="common_disabled" name={[field.name, 'paymentType']} fieldKey={[field.fieldKey, 'paymentType']} rules={[{ required: true, message: '不能为空' }]}>
                                                        <Radio.Group className="goldRadio" onChange={e=>this.typeChange(e,index)}>
                                                            <Radio value="B_C_DIRECT" disabled={this.state.directArr[index]=='NODIRECT'}>银企直连</Radio>
                                                            <Radio value="E_BANK">网银支付</Radio>
                                                            <Radio value="CANCEL">取消支付</Radio>
                                                        </Radio.Group>
                                                    </Form.Item>
                                                </td>
                                                <td key={field.id}>
                                                    {
                                                        this.state.typeArr[index]=='B_C_DIRECT'?
                                                        <>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="对公转账：" name={[field.name, 'toPublic']} fieldKey={[field.fieldKey, 'toPublic']} rules={[{ required: true, message: '不能为空' }]}>
                                                                    <Select style={{width:'120px'}}>
                                                                        <Option value='0'>是</Option>
                                                                        <Option value='1'>否</Option>
                                                                    </Select>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="同行转账：" name={[field.name, 'identicalBank']} fieldKey={[field.fieldKey, 'identicalBank']} rules={[{ required: true, message: '不能为空' }]}>
                                                                    <Select style={{width:'120px'}}>
                                                                        <Option value='0'>是</Option>
                                                                        <Option value='1'>否</Option>
                                                                    </Select>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="付款用途：" name={[field.name, 'payPurpose']} fieldKey={[field.fieldKey, 'payPurpose']} rules={[{ required: true, message: '不能为空' }]}>
                                                                    <Select style={{width:'120px'}} onChange={value=>this.purposeChange(value,index)}>
                                                                        <Option value="服务费">服务费</Option>
                                                                        <Option value="往来款">往来款</Option>
                                                                        <Option value="报销款">报销款</Option>
                                                                        <Option value="业务费">业务费</Option>
                                                                        <Option value="租赁费">租赁费</Option>
                                                                        <Option value="水电费">水电费</Option>
                                                                        <Option value="其他">其他</Option>
                                                                    </Select>
                                                                </Form.Item>
                                                            </div>
                                                            {
                                                                this.state.purposeArr[index]?
                                                                <div>
                                                                    <Form.Item className="common_disabled" name={[field.name, 'purposeRemark']} fieldKey={[field.fieldKey, 'purposeRemark']} rules={[{ required: true, message: '请输入付款用途'}]}>
                                                                        <Input style={{width:'185px'}}/>
                                                                    </Form.Item>
                                                                </div>:null
                                                            }
                                                        </>:
                                                        (
                                                            this.state.typeArr[index]=='E_BANK'?
                                                            <div>
                                                                <Form.Item className="common_disabled" name="payTime" label="转账时间：" name={[field.name, 'payTime']} fieldKey={[field.fieldKey, 'payTime']} rules={[{ required: true, message: '不能为空' }]}>
                                                                    <DatePicker placeholder="选择日期" format="YYYY-MM-DD" style={{width:'120px'}} suffixIcon=""/>
                                                                </Form.Item>
                                                            </div>:null
                                                        )
                                                    }
                                                </td>
                                            </tr>
                                        ))}
                                        </>
                                    )}
                                </Form.List>
                            </tbody>
                        </table>
                        <Row>
                            <Col span={24}>
                                <Form.Item name="payPassword" label="交易密码：" rules={[{ required: true, message: '不能为空' }]} labelCol={{span: 2}} className="pwdLabel">
                                    <Input.Password placeholder="请输入交易密码" style={{wdith:'350px'}}/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item name="applyRemark" label="支付说明：" labelCol={{span: 2}} rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 3, maxRows: 5 }} placeholder="请输入申请说明" maxLength={50} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                        {
                            this.state.rowData.sourceChannel=='OA_FINANCE_EXPENSE'?
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="OA审批记录：" style={{lineHeight:'40px'}} labelCol={{span: 2}} >
                                        <Button type="link" className="goldLink" size="small" onClick={this.openRecord}>查看</Button>
                                    </Form.Item>
                                </Col>
                            </Row>:null
                        }
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.closePay}>取 消</Button>
                        <Button className="goldBtn" onClick={this.submitPay} loading={this.state.btnLoading}>确 认</Button>
                    </div>
                    {
                        this.state.rowData.processId!=''&&this.state.rowData.processId!=undefined?
                        <>
                            <p className="fullScreenTitle">审批记录</p>
                            <Records onRef={ref => this.$Recordsss=ref}/>
                        </>
                        :null
                    }
                </div>
                {/* 再次支付 */}
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==5?'':'none'}`}}>
                    <p className="fullScreenTitle" style={{position:'relative'}}>
                        <span>支付</span>
                        <span style={{position:'absolute',right:'50px',fontSize:'14px',color:'#7B7D86'}}>{this.state.rowData.sourceChannel=='OA_FINANCE_EXPENSE'?'OA用款审批单':''}</span>
                    </p>
                    <table className="commonTable">
                        <tbody>
                            <tr>
                                <td>流程名称</td>
                                <td>{this.state.detail.title}</td>
                                <td>发起人</td>
                                <td>{userInfo.name}</td>
                            </tr>
                            <tr>
                                <td>发起部门</td>
                                <td>{userInfo.deptName}</td>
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
                                        (fileList?fileList.split(','):[]).map(item=><Button type="link" href={item} target="blank" className="goldLink" key={item}>{filterQueryString(item)}</Button>)
                                    }
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <Form autoComplete="off" ref={this.repayFormRef} {...layout} labelAlign="right" name="payForm" onFinish={this.submitPay} initialValues={{type:''}} className="common_formStyle" style={{marginTop:'20px'}}>
                        <table className="longTable">
                            <tbody>
                                <tr className="tabTitle">
                                    <td colSpan={7}>账户信息</td>
                                </tr>
                                <tr>
                                    <td style={{minWidth:'250px'}}>用款单位</td>
                                    <td style={{minWidth:'250px'}}>收款单位</td>
                                    <td style={{width:'150px'}}>用款金额（元）</td>
                                    <td style={{width:'150px'}}>支付状态</td>
                                    <td style={{width:'150px'}}>备注</td>
                                    <td style={{width:'150px'}}>支付方式</td>
                                    <td style={{minWidth:'230px'}}>支付性质</td>
                                </tr>
                                <Form.List name="detailList">
                                    {(fields, { add, remove }) => (
                                        <>
                                        {fields.map((field,index) => (
                                            <tr key={index}>
                                                <td key={field.id}>
                                                    <div>
                                                    <Form.Item className="common_disabled" label="客户名称：" name={[field.name, 'expendCustomerNo']} fieldKey={[field.fieldKey, 'expendCustomerNo']} rules={[{ required: true, message: '不能为空' }]}>
                                                            <Select showSearch filterOption={false} onSearch={value=>this.handleCurSearchs(value,index)} value={this.state.searchCurNames[index]} style={{width:'100%'}} onChange={(value,option)=>this.curChange(value,option,index)} disabled={this.state.detail.sourceChannel=='CREDIT_FINANCE_EXPENSE'?true:false}>
                                                                {
                                                                    (this.state.curtormerOptionSingles[index]||[]).map(item=><Option value={item.customerNo} key={item.id}>{item.customerName}</Option>)
                                                                }
                                                            </Select>
                                                        </Form.Item>
                                                    </div>
                                                    <div>
                                                        <Form.Item className="common_disabled" label="银行账号：" name={[field.name, 'expendCustomerBankId']} fieldKey={[field.fieldKey, 'expendCustomerBankId']} rules={[{ required: true, message: '不能为空' }]}>
                                                            <Select filterOption={false} onChange={(value,option)=>this.bankChanges(value,option,index)} style={{width:'100%'}} disabled={(this.state.detail.detailList[index]?this.state.detail.detailList[index].payStatus:'')==2}>
                                                                {
                                                                    (this.state.accountOption[index] || []).map(item=><Option value={item.id} key={item.id} bankAccountName={item.bankAccountName} bankName={item.bankName} direct={item.direct}>{item.bankAccountNo}</Option>)
                                                                }
                                                            </Select>
                                                        </Form.Item>
                                                    </div>
                                                    <div>
                                                        <Form.Item className="common_disabled" label="银行户名：" name={[field.name, 'expendAccountName']} fieldKey={[field.fieldKey, 'expendAccountName']}>
                                                            <Input disabled style={{width:'100%'}}/>
                                                        </Form.Item>
                                                    </div>
                                                    <div>
                                                        <Form.Item className="common_disabled" label="银行名称：" name={[field.name, 'expendBankName']} fieldKey={[field.fieldKey, 'expendBankName']}>
                                                            <Input disabled style={{width:'100%'}}/>
                                                        </Form.Item>
                                                    </div>
                                                </td>
                                                <td key={field.id}>
                                                    <div>
                                                        <Form.Item className="common_disabled" label="客户名称：" name={[field.name, 'incomeCustomerName']} fieldKey={[field.fieldKey, 'incomeCustomerName']}>
                                                            <Input disabled style={{width:'100%'}}/>
                                                        </Form.Item>
                                                    </div>
                                                    {(this.state.detail.sourceChannel!='OA_FINANCE_EXPENSE'||(this.state.detail.detailList[index]?this.state.detail.detailList[index].payStatus:'')==2)?
                                                        <>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行户名：" name={[field.name, 'incomeAccountName']} fieldKey={[field.fieldKey, 'incomeAccountName']}>
                                                                    <Input disabled style={{width:'100%'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行账号：" name={[field.name, 'incomeAccountNo']} fieldKey={[field.fieldKey, 'incomeAccountNo']}>
                                                                    <Input disabled style={{width:'100%'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行名称：" name={[field.name, 'incomeBankName']} fieldKey={[field.fieldKey, 'incomeBankName']}>
                                                                    <Input disabled style={{width:'100%'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div style={{position:"relative"}}>
                                                                <Form.Item className="common_disabled" label="银行行号：" name={[field.name, 'incomeBankNo']} fieldKey={[field.fieldKey, 'incomeBankNo']}>
                                                                    <Input disabled style={{width:'100%'}}/>
                                                                </Form.Item>
                                                                {
                                                                    this.state.expendTag[index]?<Button type="link" className="goldLink" style={{position:'absolute',right:'5px',top:'5px'}} onClick={e=>this.updateAccount(index)}>更新</Button>:null
                                                                }                                                            
                                                            </div>
                                                        </>
                                                        :<>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行户名：" name={[field.name, 'incomeAccountName']} fieldKey={[field.fieldKey, 'incomeAccountName']}>
                                                                    <Input style={{width:'100%',border:'1px solid #DCDFE6',marginBottom:'5px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行账号：" name={[field.name, 'incomeAccountNo']} fieldKey={[field.fieldKey, 'incomeAccountNo']}>
                                                                    <Input style={{width:'100%',border:'1px solid #DCDFE6',marginBottom:'5px'}}/>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行名称：" name={[field.name, 'incomeBankName']} fieldKey={[field.fieldKey, 'incomeBankName']} rules={[{ required: true, message: '不能为空' }]}>
                                                                    <Select showSearch filterOption={false} onSearch={value=>this.handleBankSearch(value,index)} value={this.state.searchBankName} onChange={(value,option)=>this.bankChange(value,option,index)} style={{width:'100%'}}>
                                                                        {
                                                                            (this.state.bankOption[index] || []).map(item=><Option value={item.lineNumber} key={item.lineNumber}>{item.branchAlias}</Option>)
                                                                        }
                                                                    </Select>
                                                                </Form.Item>
                                                            </div>
                                                            <div>
                                                                <Form.Item className="common_disabled" label="银行行号：" name={[field.name, 'incomeBankNo']} fieldKey={[field.fieldKey, 'incomeBankNo']} rules={[{ required: true, message: '不能为空' }]}>
                                                                    <Input disabled style={{width:'100%'}}/>
                                                                </Form.Item>
                                                            </div>
                                                        </>
                                                    }
                                                </td>
                                                <td key={field.id}>
                                                    <Form.Item className="common_disabled" name={[field.name, 'amount']} fieldKey={[field.fieldKey, 'amount']}>
                                                        <Input disabled style={{width:'100%'}}/>
                                                    </Form.Item>
                                                </td>
                                                <td key={field.id}>
                                                    <Form.Item className="common_disabled" name={[field.name, 'payStatusStr']} fieldKey={[field.fieldKey, 'payStatusStr']}>
                                                        <Input disabled style={{width:'100%'}}/>
                                                    </Form.Item>
                                                </td>
                                                <td key={field.id}>
                                                    <Form.Item className="common_disabled">
                                                        {this.state.detail.detailList[index]?this.state.detail.detailList[index].payResult:null}
                                                    </Form.Item>
                                                </td>
                                                <td key={field.id}>
                                                    {
                                                        (this.state.detail.detailList[index]?this.state.detail.detailList[index].payStatus!=2:'')?
                                                        <Form.Item className="common_disabled" name={[field.name, 'paymentType']} fieldKey={[field.fieldKey, 'paymentType']} rules={[{ required: true, message: '不能为空' }]}>
                                                            <Radio.Group className="goldRadio" onChange={e=>this.typeChange(e,index)}>
                                                                <Radio value="B_C_DIRECT" disabled={this.state.directArr[index]=='NODIRECT'}>银企直连</Radio>
                                                                <Radio value="E_BANK">网银支付</Radio>
                                                                <Radio value="CANCEL">取消支付</Radio>
                                                            </Radio.Group>
                                                        </Form.Item>:null
                                                    }
                                                </td>
                                                <td key={field.id}>
                                                    {
                                                        
                                                        (this.state.detail.detailList[index]?this.state.detail.detailList[index].payStatus!=2:'')?<>
                                                            {
                                                                this.state.typeArr[index]=='B_C_DIRECT'?
                                                                <>
                                                                    <div>
                                                                        <Form.Item className="common_disabled" label="对公转账：" name={[field.name, 'toPublic']} fieldKey={[field.fieldKey, 'toPublic']} rules={[{ required: true, message: '不能为空' }]}>
                                                                            <Select style={{width:'120px'}}>
                                                                                <Option value='0'>是</Option>
                                                                                <Option value='1'>否</Option>
                                                                            </Select>
                                                                        </Form.Item>
                                                                    </div>
                                                                    <div>
                                                                        <Form.Item className="common_disabled" label="同行转账：" name={[field.name, 'identicalBank']} fieldKey={[field.fieldKey, 'identicalBank']} rules={[{ required: true, message: '不能为空' }]}>
                                                                            <Select style={{width:'120px'}}>
                                                                                <Option value='0'>是</Option>
                                                                                <Option value='1'>否</Option>
                                                                            </Select>
                                                                        </Form.Item>
                                                                    </div>
                                                                    <div>
                                                                        <Form.Item className="common_disabled" label="付款用途：" name={[field.name, 'payPurpose']} fieldKey={[field.fieldKey, 'payPurpose']} rules={[{ required: true, message: '不能为空' }]}>
                                                                            <Select style={{width:'120px'}} onChange={value=>this.purposeChange(value,index)}>
                                                                                <Option value="服务费">服务费</Option>
                                                                                <Option value="往来款">往来款</Option>
                                                                                <Option value="报销款">报销款</Option>
                                                                                <Option value="业务费">业务费</Option>
                                                                                <Option value="租赁费">租赁费</Option>
                                                                                <Option value="水电费">水电费</Option>
                                                                                <Option value="其他">其他</Option>
                                                                            </Select>
                                                                        </Form.Item>
                                                                    </div>
                                                                    {
                                                                        this.state.purposeArr[index]?
                                                                        <div>
                                                                            <Form.Item className="common_disabled" name={[field.name, 'purposeRemark']} fieldKey={[field.fieldKey, 'purposeRemark']} rules={[{ required: true, message: '请输入付款用途'}]}>
                                                                                <Input style={{width:'185px'}}/>
                                                                            </Form.Item>
                                                                        </div>:null
                                                                    }
                                                                </>:
                                                                (
                                                                    this.state.typeArr[index]=='E_BANK'?
                                                                    <div>
                                                                        <Form.Item className="common_disabled" name="payTime" label="转账时间：" name={[field.name, 'payTime']} fieldKey={[field.fieldKey, 'payTime']} rules={[{ required: true, message: '不能为空' }]}>
                                                                            <DatePicker placeholder="选择日期" format="YYYY-MM-DD" style={{width:'120px'}}/>
                                                                        </Form.Item>
                                                                    </div>:null
                                                                )
                                                            }
                                                        </>:null
                                                    }
                                                </td>
                                            </tr>
                                        ))}
                                        </>
                                    )}
                                </Form.List>
                            </tbody>
                        </table>
                        <Row>
                            <Col span={24}>
                                <Form.Item name="payPassword" label="交易密码：" rules={[{ required: true, message: '不能为空' }]} labelCol={{span: 2}} className="pwdLabel">
                                    <Input.Password placeholder="请输入交易密码" style={{wdith:'350px'}}/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item name="applyRemark" label="支付说明：" labelCol={{span: 2}} rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 3, maxRows: 5 }} placeholder="请输入申请说明" maxLength={50} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                        {
                            this.state.rowData.sourceChannel=='OA_FINANCE_EXPENSE'?
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="OA审批记录：" style={{lineHeight:'40px'}} labelCol={{span: 2}} >
                                        <Button type="link" className="goldLink" size="small" onClick={this.openRecord}>查看</Button>
                                    </Form.Item>
                                </Col>
                            </Row>:null
                        }
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.closePay}>取 消</Button>
                        <Button className="goldBtn" onClick={this.submitPay} loading={this.state.btnLoading}>确 认</Button>
                    </div>
                    {
                        this.state.rowData.processId!=''&&this.state.rowData.processId!=undefined?
                        <>
                            <p className="fullScreenTitle">审批记录</p>
                            <Records onRef={ref => this.$Recordssss=ref}/>
                        </>
                        :null
                    }
                </div>
                <Modal title="审批记录" forceRender visible={this.state.visible} style={{minWidth:'960px'}} onCancel={this.closeRecord}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeRecord}>关 闭</Button>,
                    ]}>
                    <PayRecord recordList={this.state.detail.oaApprovalRecordList}/>
                </Modal>
                {/* 支付审批记录 */}
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==6?'':'none'}`}}>
                    <p className="fullScreenTitle" style={{position:'relative'}}>
                        <span>支付审批记录</span>
                        <span style={{position:'absolute',right:'50px',fontSize:'14px',color:'#7B7D86'}}>{this.state.rowData.sourceChannel=='OA_FINANCE_EXPENSE'?'OA用款审批单':''}</span>
                    </p>
                    <PayVerifyDetail detailMsg={this.state.detail} keyStatus={this.state.tabStatus} detailMsg={this.state.verifyDetail} openVerifyDetail={e=>this.openRecords(e)}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closeVerifyDetail}>关 闭</Button>
                    </div>
                </div>         
                <Modal title="审批记录" forceRender visible={this.state.visibles} style={{minWidth:'960px'}} onCancel={this.closeRecords}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeRecords}>关 闭</Button>,
                    ]}>
                    <Records onRef={ref => this.$RecordDetail=ref}/>
                </Modal>
            </div>
		)
    }
}
export default withRouter(PayManage)
