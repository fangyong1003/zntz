import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Select, Upload, DatePicker, Popconfirm, Modal } from 'antd';
import FinanceDetail from '@view/finance/FinanceDetail.jsx'
import WorkFlowRecord from '@/components/workFlow/WorkFlowRecord.jsx'
import WarrentDetail from '@view/warrant/WarrentDetail.jsx'
import MortgageDetail from '@view/warrant/MortgageDetail.jsx'
import PledgeDetail from '@view/warrant/PledgeDetail.jsx'
import ReliveDetail from '@view/warrant/ReliveDetail.jsx'
import { PlusCircleOutlined,MinusCircleOutlined,UploadOutlined } from '@ant-design/icons';
import { tableStyleFun, formatDate, filterQueryString, chineseStr, authUrl } from '@public/'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import * as API from '@api/index'
import '@assets/css/public.scss'
import moment from 'moment';
const { Option } = Select;
const { TextArea } = Input;
class FinanceApply extends Component {
    searchFormRef = React.createRef()
    submitformRef = React.createRef()
    state = {
        list: [
            {
                title: '编号',
                dataIndex: 'expenseNo',
                key: 'expenseNo',
                width:150,
            },
            {
                title: '标题',
                dataIndex: 'title',
                key: 'title',
                width:220,
            },
            {
                title: '收款单位',
                dataIndex: 'bankAccountName',
                key: 'bankAccountName',
                width:150,
                render:(text,record,index)=><div>
                    {
                        (record.detailList||[]).map(item=><div>{item.incomeCustomerName}</div>)
                    }
                </div>
            },
            {
                title: '用款金额（元）',
                width:150,
                render:(text,record,index)=><div>
                    {
                        (record.detailList||[]).map(item=><div>{item.amount}</div>)
                    }
                </div>
            },
            {
                title: '账号',
                dataIndex: 'incomeAccountNo',
                key: 'incomeAccountNo',
                width:180,
                render:(text,record,index)=><div>
                    {
                        (record.detailList||[]).map(item=><div>{item.incomeAccountNo}</div>)
                    }
                </div>
            },
            {
                title: '用款日期',
                dataIndex: 'paymentTime',
                key: 'paymentTime',
                width:100,
                render:(text,record,index)=>formatDate(text)
            },
            {
                title: '状态',
                dataIndex: 'statusStr',
                key: 'statusStr',
                width:100,
            },
            {
                title: '操作',
                width:150,
                fixed: 'right',
                render:(text,record,index)=><div>
                    {
                        record.status==0?<>
                            {
                                ishasBtn(this.props.location.state,'编辑')?<Button type="link" className="goldLink" size="small" onClick={()=>this.add(2,record)}>编辑</Button>:null
                            }
                            {
                            (record.status=='0'&&record.processTaskType=='START_NODE')&&ishasBtn(this.props.location.state,'终止')?<Button type="link" className="goldLink" size="small" onClick={()=>this.shutDown(record)}>终止</Button>:null
                        }
                            {
                                ishasBtn(this.props.location.state,'删除')?<Popconfirm
                                    title="请确认是否删除数据！"
                                    onConfirm={() => this.delete(record)}
                                    okText="确 定"
                                    cancelText="取 消"
                                >
                                    <Button type="link" className="goldLink" size="small">删除</Button>
                                </Popconfirm>:null
                            }
                                
                        </>:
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
            status:'',
        },
        showToggle:1,
        fileList:[],
        options:[],
        searchCurName:'',
        searchCurNames:'',
        curtormerOption:[[]],
        curtormerOptions:[[]],
        curtormerOptionSingle:[[]],
        curtormerOptionSingles:[[]],
        curBankOption:[[]],
        handleType:1,
        rowData:'',
        detail:'',
        amountArr:[],
        countNum:0,
        saveLoading:false,
        submitLoading:false,
        relatedVal:'NONE',
        projectOptions:[],
        warrantList:[],
        visibles:false,
        detailMsg:'',
        warrantVisible:false,
    }
	UNSAFE_componentWillMount(){
        this.getList();
        this.getOptionList();
    }
    async componentDidMount(){
        if(this.getQueryStr()&&this.getQueryStr().visible=='show'){
            await this.add(1);
            let relatedTypeVal = this.getQueryStr()?this.getQueryStr().relatedType:'';
            let relatedInfoNoVal = this.getQueryStr()?this.getQueryStr().projectNo:'';
            let projectNameVal = this.getQueryStr()?this.getQueryStr().projectName:'';
            if(relatedTypeVal!=''&&relatedInfoNoVal!=''&&projectNameVal!=''){
                this.setState({relatedVal:relatedTypeVal})
                await this.getProjectLists(projectNameVal);
                await this.projectChange(relatedInfoNoVal)
            var user = JSON.parse(window.localStorage.getItem('user'));
            let date = new Date();
            let str = `${date.getFullYear()}年${date.getMonth()+1}月${date.getDate()}日`
                this.submitformRef.current.setFieldsValue({title:`用款审批-${user.name}-${str}`,relatedType:relatedTypeVal,relatedInfoNo:relatedInfoNoVal});
            }
        }
    }
    getQueryStr = () =>{
        let str = this.props.location.search;
        if(str !=='' && str !== undefined){
            let newUrl = JSON.parse("{" + 
                str.replace("?", "\"")
                    .replace(new RegExp(/(&)/g),'\",\"')
                    .replace(new RegExp(/(=)/g),'\":\"')
                + "\"}")
            return newUrl
        }
    }
    lookWarrentDetail = record =>{
		API.POST(`/${API.ApiPath}/v1/warrant/detail`,{warrantNo:record.warrantNo}).then(res=>{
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
        this.setState({
            warrentVisible:true,
        })
    }
    closeWarrant = () => {
        this.setState({
            warrentVisible:false,
        })
    }
    relatedChange = value => {
        this.setState({
            relatedVal:value,
        })
    }
    lookWarrant = () => {
        this.setState({
            visibles:true
        })
    }
    closeModal = () => {
        this.setState({
            visibles:false
        })
    }
    projectChange = async value => {
        if(value==''||value==undefined||value==null)return
		API.POST(`/${API.ApiPath}/v1/warrant/list`,{
            name:'',
            warrantType:'',
            status:'1',
            listType:'1',
			pageNum:1,
            pageSize:100,
            enablePaging:false,
            projectNo:value,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    warrantList:res.data.list||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    warrantList:[],
                })
			}
		})

    }
    getProjectLists = async value => {
		API.POST(`/${API.ApiPath}/v1/project/list`,{
            projectName:value,
			pageNum:1,
            pageSize:100,
            projectTabTag:0,
            enablePaging:false,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    projectOptions:res.data.list||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    projectOptions:[],
                })
			}
		})
    }
    delete = record => {
		API.GET(`/${API.ApiPath}/v1/finance/expense/delete`,{financeExpenseId:record.id}).then(res=>{
            if(res.code=='000000'){
                this.getList();
			}else{
				message.error(res.msg)
			}
		})
    }
	getList = () => {
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/expense/apply/list`,{
			pageNum: this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            searchName:this.state.searchFormValue.searchName,
            status:this.state.searchFormValue.status,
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
	getOptionList = ()=>{
		API.GET(`/${API.ApiPath}/v1/finance/expense/usage/list`).then(res=>{
            if(res.code=='000000'){
                let keyArr = Object.keys(res.data);
                let option = [];
                (keyArr || []).forEach(element => {
                    option.push({
                        label:res.data[element],
                        value:element,
                    })
                });
                this.setState({
                    options:option,
                })
			}else{
                this.setState({
                    options:[],
                })
				message.error(res.msg)
			}
		})
    }
    handleCurSearch = async (value,index,type,options) => {
        let deepOptions = JSON.parse(JSON.stringify(this.state.curtormerOption))
        let deepOptionSingle = JSON.parse(JSON.stringify(this.state.curtormerOptionSingle))
		API.GET(`/${API.ApiPath}/v1/customer/bank/list/info`,{
            customerName:value,
            customerNature:'',
        }).then(res=>{
            if(res.code=='000000'){
                deepOptions[index] = res.data || [];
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
                deepOptionSingle[index] = singleArr || [];
                this.setState({
                    curtormerOption:deepOptions,
                    curtormerOptionSingle:deepOptionSingle,
                    searchCurName:value,
                })
                if(type==2){
                    this.curChange('',options,index)
                }
			}else{
                this.setState({
                    curtormerOption:deepOptions,
                    curtormerOptionSingle:deepOptionSingle,
                })
			}
		})
    }
    handleCurSearchs = async (value,index) => {
        let deepOptions = JSON.parse(JSON.stringify(this.state.curtormerOptions))
        let deepOptionSingle = JSON.parse(JSON.stringify(this.state.curtormerOptionSingles))
		API.GET(`/${API.ApiPath}/v1/customer/bank/list/info`,{
            customerName:value,
            customerNature:'INTERNAL',
        }).then(res=>{
            if(res.code=='000000'){
                deepOptions[index] = res.data || [];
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
                deepOptionSingle[index] = singleArr || [];
                this.setState({
                    curtormerOptions:deepOptions,
                    curtormerOptionSingles:deepOptionSingle,
                    searchCurNames:value,
                })
			}else{
                this.setState({
                    curtormerOptions:deepOptions,
                    curtormerOptionSingles:deepOptionSingle,
                })
			}
		})
    }
    curChange = async (value,option,index) => {
        let arr = [];
        (this.state.curtormerOption[index] || []).forEach(item=>{
            if(option.customerNo==item.customerNo){
                arr.push(item);
            }
        })
        this.state.curBankOption[index] = arr;
        this.setState({
            curBankOption:this.state.curBankOption
        })
    }
    bankChange = async (value,option,index) => {
        const values = await this.submitformRef.current.getFieldsValue('detailList');
        values.detailList[index].incomeCustomerBankId = option.bankAccountNo;
        this.submitformRef.current.setFieldsValue(values);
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
            searchName:'',
            status:'',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    add = async (type,record) => {
        this.setState({
            searchCurName:'',
            searchCurNames:'',
            curtormerOptionSingle:[],
            curtormerOptionSingles:[],
            curtormerOption:[],
            curtormerOptions:[],
            curBankOption:[],
            fileList:[],
            projectOptions:[],
            warrantList:[],
            relatedVal:'NONE',
        })
        this.getProjectLists();
        this.submitformRef.current.resetFields();
        this.setState({
            handleType:type,
            amountArr:[],
            countNum:0,
        })
        if(type==1){//新增
            var user = JSON.parse(window.localStorage.getItem('user'));
            let date = new Date();
            let str = `${date.getFullYear()}年${date.getMonth()+1}月${date.getDate()}日`
            this.submitformRef.current.setFieldsValue({title:`用款审批-${user.name}-${str}`});
            this.setState({
                userName:user.name,
                deptName:user.deptName,
                rowData:'',
            })
        }else if(type==2){//编辑
            API.GET(`/${API.ApiPath}/v1/finance/expense/view/no`,{financeExpenseNo:record.expenseNo}).then(res=>{
                if(res.code=='000000'){
                    this.setState({
                        userName:res.data.applyOperatorName,
                        deptName:res.data.applyOperatorDeptName,
                    })
                    let arr = [];
                    let countNum = 0;
                    let amountArr = [];
                    (res.data.detailList || []).forEach(async (element,index) => {
                        let options = {
                            customerNo:element.incomeCustomerNo
                        }
                        arr.push({
                            expendCustomerNo:element.expendCustomerNo,
                            incomeCustomerNo:element.incomeCustomerNo,
                            bankAccountName:element.incomeCustomerBankId,
                            incomeCustomerBankId:element.incomeAccountNo,
                            amount:element.amount
                        })
                        await this.handleCurSearch(element.incomeCustomerName,index,2,options);
                        await this.handleCurSearchs(element.expendCustomerName,index);
                        countNum+=Number(element.amount);
                        amountArr[index] = Number(element.amount);
                        this.setState({
                            countNum:countNum,
                            amountArr:amountArr,
                        })
                    });
                    let fileArr = res.data.voucher?res.data.voucher:'';
                    let fileNewArr = [];
                    if(fileArr){
                        (fileArr.split(',')||[]).forEach(element=>{
                            fileNewArr.push({
                                name:filterQueryString(element),
                                url:element,
                                response:{
                                    data:{
                                        url:element,
                                    }
                                }
                            })
                        })
                    }
                    this.setState({
                        rowData:record,
                        fileList:fileNewArr,
                        countNum:countNum,
                        amountArr:amountArr,
                        relatedVal:res.data.relatedType,
                    },()=>{
                        if(res.data.relatedType=='PROJECT'){//有关联信息
                            this.getProjectLists(res.data.relatedInfoNo);
                            this.projectChange(res.data.relatedInfoNo);
                        }
                    })
                  
                    let values = {            
                        title:res.data.title,
                        type:res.data.type,
                        relatedType:res.data.relatedType,
                        relatedInfoNo:res.data.relatedInfoNo,
                        paymentTime:res.data.paymentTime?moment(formatDate(res.data.paymentTime)):'',
                        payType:res.data.payType,
                        voucher:{fileList:fileNewArr},
                        applyRemark:res.data.applyRemark,
                        detailList:arr.length==0?[{
                            expendCustomerNo:'',
                            bankAccountName:'',
                            incomeCustomerNo:'',
                            incomeCustomerBankId:'',
                            amount:'',
                        }]:arr
                    }
                    this.submitformRef.current.setFieldsValue(values);
                }else{
                    message.error(res.msg)
                }
            })
        }
        this.setState({
            fileList:[],
            showToggle:3,
            rowData:record||'',
        })
    }
    lookDetail = record =>{
        this.setState({
            showToggle:2,
            rowData:record,
        },()=>{
            if(record.status==1||record.status==2){
                this.$Records.getList(record.processId);
            }
        })
        API.GET(`/${API.ApiPath}/v1/finance/expense/view/no`,{financeExpenseNo:record.expenseNo}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    detail:res.data
                })
            }else{
                message.error(res.msg)
            }
            })
    }
    cancel = () =>{
        this.setState({
            showToggle:1,
        })
    }
    cancelSubmit = async () => {
        await this.submitformRef.current.resetFields();
        if(this.getQueryStr()){
            if(this.getQueryStr().type==2){
                authUrl('/backlog/createworkflow',this.props)
            }else{
                authUrl('/project/apply',this.props)
            }
        }else{
            this.setState({
                showToggle:1,
            })
        }
    }
    amountChange = (e,index) => {
        this.state.amountArr[index] = e.target.value;
        this.setState({
            amountArr:this.state.amountArr,
        })
        let countNum = 0;
        (this.state.amountArr).forEach(element => {
            countNum += Number(element);
        });
        this.setState({
            countNum
        })
    }
    randomString = length => {//生成length长度的随机负数
        var str = '123456789';
        var result = '';
        for (var i = length; i > 0; --i)
          result += str[Math.floor(Math.random() * str.length)];
        return 0-Number(result);
      }
    submitForm = async () => {//提交
        let id;
        if(this.state.rowData.id==''||this.state.rowData.id==undefined){
            id = this.randomString(6);
        }else{
            id = this.state.rowData.id;
        }
        let expenseId = this.state.rowData.id;
        const values = await this.submitformRef.current.validateFields();
        let arr=[];
        let file = [];
        let amount = 0;
        (values.detailList || []).forEach(element => {
            arr.push({
                expenseId:expenseId,
                expendCustomerNo:element.expendCustomerNo,
                incomeCustomerNo:element.incomeCustomerNo,
                incomeCustomerBankId:element.bankAccountName,
                amount:Number(element.amount)
            })
            amount += Number(element.amount);
        });
        (values.voucher?values.voucher.fileList:[]).forEach(element => {
            if(element&&element.response&&element.response.data&&element.response.data.url){
                file.push(element.response.data.url);
            }
        });
        let relatedInfoId = (this.state.projectOptions||[]).find(element=>element.projectNo==values.relatedInfoNo);
        if(this.state.rowData.processTaskType=='START_NODE'){//退回特殊处理
            API.GET(`/${API.ApiPath}/v1/approval/common/use/apply/process`,{processId:this.state.rowData.processId}).then(async res=>{
                if(res.code=='000000'){
                    let verifyData = {
                        processId: this.state.rowData.processId,
                        executeType: res.data.executeType,
                        executeId: res.data.executeId,
                    }
                    let formData = {
                        processId:verifyData.processId,
                        executeType:verifyData.executeType,
                        executeId:verifyData.executeId,
                        
                        id:id,
                        title:values.title,
                        type:values.type,
                        relatedType:values.relatedType,
                        relatedInfoId:relatedInfoId?relatedInfoId.id:'',
                        relatedInfoNo:values.relatedInfoNo,
                        paymentTime:moment(values.paymentTime || '').valueOf(),
                        payType:values.payType,
                        totalAmount:Number(amount),
                        voucher:file.join(','),
                        applyRemark:values.applyRemark,
                        detailList:arr
                    }
                    this.setState({
                        submitLoading:true
                    })
                    API.POST(`/${API.ApiPath}/v1/finance/expense/submit`,formData).then(res=>{
                       
                        if(res.code=='000000'){
                            message.success(res.msg);
                            this.setState({
                                showToggle:1,
                                pageNum:1,
                                submitLoading:false
                            },()=>this.getList())
                        }else{
                            this.setState({
                                submitLoading:false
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
        }else{
            let formData = {
                id:id,
                title:values.title,
                type:values.type,
                relatedType:values.relatedType,
                relatedInfoId:relatedInfoId?relatedInfoId.id:'',
                relatedInfoNo:values.relatedInfoNo,
                paymentTime:moment(values.paymentTime || '').valueOf(),
                payType:values.payType,
                totalAmount:Number(amount),
                voucher:file.join(','),
                applyRemark:values.applyRemark,
                detailList:arr
            }
            this.setState({
                submitLoading:true
            })
            API.POST(`/${API.ApiPath}/v1/finance/expense/submit`,formData).then(res=>{
                if(res.code=='000000'){
                    message.success(res.msg);
                    this.setState({
                        showToggle:1,
                        pageNum:1,
                        submitLoading:false
                    },()=>this.getList())
                }else{
                    this.setState({
                        submitLoading:false
                    })
                    message.error(res.msg)
                }
            })
        }
        if(this.getQueryStr()){
            if(this.getQueryStr().type==2){
                authUrl('/backlog/createworkflow',this.props)
            }else{
                authUrl('/project/apply',this.props)
            }
        }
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
        API.GET(`/${API.ApiPath}/finance/expense/approval/stop`,{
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

    saveForm = async () => {//保存
        let id;
        let expenseId;
        if(this.state.handleType==1){//新增
            id = '';
            expenseId = '';
        }else if(this.state.handleType==2){//编辑
            id = this.state.rowData.id;
            expenseId = this.state.rowData.id;
        }
        const values = await this.submitformRef.current.validateFields();
        let arr=[];
        let file = [];
        let amount = 0;
        (values.detailList || []).forEach(element => {
            arr.push({
                expenseId:expenseId,
                expendCustomerNo:element.expendCustomerNo,
                incomeCustomerNo:element.incomeCustomerNo,
                incomeCustomerBankId:element.bankAccountName,
                amount:Number(element.amount),
            })
            amount += Number(element.amount);
        });
        (values.voucher?values.voucher.fileList:[]).forEach(element => {
            file.push(element.response.data.url);
        });
        let relatedInfoId = (this.state.projectOptions||[]).find(element=>element.projectNo==values.relatedInfoNo);
        let formData = {
            id:id,
            title:values.title,
            type:values.type,
            relatedType:values.relatedType,
            relatedInfoNo:values.relatedInfoNo,
            relatedInfoId:relatedInfoId?relatedInfoId.id:'',
            paymentTime:moment(values.paymentTime || '').valueOf(),
            payType:values.payType,
            totalAmount:Number(amount),
            voucher:file.join(','),
            applyRemark:values.applyRemark,
            detailList:arr
        }
        this.setState({
            saveLoading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/expense/save`,formData).then(res=>{
          
            if(res.code=='000000'){
                message.success(res.msg);
                this.setState({
                    showToggle:1,
                    pageNum:1,
                    saveLoading:false,
                },()=>this.getList())
			}else{
                this.setState({
                    saveLoading:false,
                })
                message.error(res.msg)
			}
		})
        if(this.getQueryStr()){
            if(this.getQueryStr().type==2){
                authUrl('/backlog/createworkflow',this.props)
            }else{
                authUrl('/project/apply',this.props)
            }
        }
    }
    updateSomeOption = index => {
        let indexs = index+1;
        this.state.curtormerOptions[indexs] = [];
        this.state.curtormerOptionSingles[indexs] = [];
        this.state.curtormerOption[indexs] = [];
        this.state.curtormerOptionSingle[indexs] = [];
        this.state.curBankOption[indexs] = [];
        this.setState({
            curtormerOptions:this.state.curtormerOptions,
            curtormerOptionSingles:this.state.curtormerOptionSingles,
            curtormerOption:this.state.curtormerOption,
            curtormerOptionSingle:this.state.curtormerOptionSingle,
            curBankOption:this.state.curBankOption,
        })
    }
    removeSomeOption = index => {
        this.state.curtormerOptions.splice(index,1);
        this.state.curtormerOptionSingles.splice(index,1);
        this.state.curtormerOption.splice(index,1);
        this.state.curtormerOptionSingle.splice(index,1);
        this.state.curBankOption.splice(index,1);
        this.setState({
            curtormerOptions:this.state.curtormerOptions,
            curtormerOptionSingles:this.state.curtormerOptionSingles,
            curtormerOption:this.state.curtormerOption,
            curtormerOptionSingle:this.state.curtormerOptionSingle,
            curBankOption:this.state.curBankOption,
        })
    }
	render(){
        const fileChange = info => {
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
                fileList:info.fileList,
            })
        }       
        const handlePreview = async file => {
            window.open(file.response.data.url)
        };
		return (
			<div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Card bordered={false}  style={{marginBottom:'20px'}} className="common_cardStyle">
                        <Row>
                            <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{status:''}}>
                                <Col>
                                    <Form.Item name="searchName">
                                        <Input placeholder="请输入编号/收款单位查询"/>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Form.Item label="状态：" name="status">
                                        <Select allowClear={true}>
                                            <Option value="" key="">全部</Option>
                                            <Option value={0} key={0}>草稿</Option>
                                            <Option value={1} key={1}>审批中</Option>
                                            <Option value={2} key={2}>通过</Option>
                                            <Option value={3} key={3}>不通过</Option>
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
                                    <Button onClick={()=>this.add(1)} className="goldBorderBtn">新增</Button>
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
                    <FinanceDetail detailMsg={this.state.detail} warrantFun={this.lookWarrentDetail}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancel}>关 闭</Button>
                    </div>
                    {
                        this.state.rowData.status==1||this.state.rowData.status==2?<>
                            <p className="fullScreenTitle">审批记录</p>
                            <WorkFlowRecord onRef={ref => this.$Records=ref}/>
                        </>:null
                    }
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">用款审批单</p>
                    <Form ref={this.submitformRef} name="newFormValue" onFinish={this.submitForm} className="common_formStyle financeForm"
                        initialValues={{
                            relatedType:'NONE',
                            detailList:[{
                            expendCustomerNo:'',
                            bankAccountName:'',
                            incomeCustomerNo:'',
                            incomeCustomerBankId:'',
                            amount:'',
                        }]}
                    }>
                        <Row>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="标题：" name="title">
                                    <Input placeholder="请输入"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="发起人：" style={{lineHeight:'40px'}}>{this.state.userName}</Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="发起部门：" style={{lineHeight:'40px'}}>{this.state.deptName}</Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="关联信息：" name="relatedType" rules={[{ required: true, message: '不能为空' }]}>
                                    <Select onChange={this.relatedChange}>
                                        <Option value='NONE' key='NONE'>无关联信息</Option>
                                        <Option value='PROJECT' key='PROJECT'>关联项目信息</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            {
                                this.state.relatedVal=='PROJECT'?<>
                                <Col xl={{span:8}} lg={{span:12}}>
                                    <Form.Item label="项目名称：" name="relatedInfoNo" rules={[{ required: true, message: '不能为空' }]}>
                                        <Select showSearch filterOption={false} onSearch={value=>this.getProjectLists(value)} onChange={this.projectChange}>
                                            {
                                                (this.state.projectOptions||[]).map(item=><Option value={item.projectNo} id={item.id} key={item.projectNo}>{item.name}</Option>)
                                            }
                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col xl={{span:8}} lg={{span:12}}>
                                    <Form.Item label="担保品编号：">
                                        <a className="goldLink" style={{lineHeight:'40px'}} onClick={this.lookWarrant}>查看</a>
                                    </Form.Item>
                                </Col>
                                </>:null
                            }
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="用款类别：" name="type" rules={[{ required: true, message: '不能为空' }]}>
                                    <Select>
                                        {
                                            (this.state.options || []).map(item =><Option value={item.value} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="用款日期：" name="paymentTime" rules={[{ required: true, message: '不能为空' }]}>                                        
                                    <DatePicker placeholder="开始日期" format="YYYY-MM-DD"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="付款方式：" name="payType" rules={[{ required: true, message: '不能为空' }]}>
                                    <Input placeholder="请输入"/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col lg={{span:12}}>
                                <Form.Item label="用款总金额（小写）：" style={{marginBottom:0,lineHeight:'40px'}} className="longLabel" >￥{this.state.countNum}元</Form.Item>
                            </Col>
                            <Col lg={{span:12}}>
                                <Form.Item label="用款总金额（大写）：" className="longLabel" style={{marginBottom:0,lineHeight:'40px'}}>{chineseStr(this.state.countNum)}</Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col>
                                <table className="common_table_Title">
                                    <tbody>
                                        <tr className="tabTitle">
                                            <td colSpan={6}>收款账户信息</td>
                                        </tr>
                                        <tr>
                                            <td>用款单位名称</td>
                                            <td>收款单位名称</td>
                                            <td>开户银行</td>
                                            <td>账号</td>
                                            <td>用款金额（元）</td>
                                            <td>操作</td>
                                        </tr>
                                        <Form.List name="detailList">
                                            {(fields, { add, remove }) => (
                                                <>
                                                {fields.map((field,index) => (
                                                    <tr key={index}>
                                                        <td className="form_td">
                                                            <Form.Item name={[field.name, 'expendCustomerNo']} fieldKey={[field.fieldKey, 'expendCustomerNo']} className="common_table_form">
                                                                <Select showSearch filterOption={false} onSearch={value=>this.handleCurSearchs(value,index)} value={this.state.searchCurNames}>
                                                                    {
                                                                        (this.state.curtormerOptionSingles[index]||[]).map(item=><Option value={item.customerNo} key={item.id}>{item.customerName}</Option>)
                                                                    }
                                                                </Select>
                                                            </Form.Item>
                                                        </td>
                                                        <td className="form_td">
                                                            <Form.Item name={[field.name, 'incomeCustomerNo']} fieldKey={[field.fieldKey, 'incomeCustomerNo']} className="common_table_form">
                                                                <Select showSearch filterOption={false} onSearch={value=>this.handleCurSearch(value,index,1)} value={this.state.searchCurName} onChange={(value,option)=>this.curChange(value,option,index)}>
                                                                    {
                                                                        (this.state.curtormerOptionSingle[index]||[]).map(item=><Option customerNo={item.customerNo} value={item.customerNo} key={item.id}>{item.customerName}</Option>)
                                                                    }
                                                                </Select>
                                                            </Form.Item>
                                                        </td>
                                                        <td className="form_td">
                                                            <Form.Item name={[field.name, 'bankAccountName']} fieldKey={[field.fieldKey, 'bankAccountName']} className="common_table_form">
                                                                <Select onChange={(value,option)=>this.bankChange(value,option,index)}>
                                                                    {
                                                                        (this.state.curBankOption[index]||[]).map((item,index)=>
                                                                            <Option className="doubleValSel" bankNo={item.bankNo} value={item.id} key={item.id} bankAccountNo={item.bankAccountNo}>
                                                                                <p className="textColor">{item.bankName}</p>
                                                                                <p className="textColor">{item.bankAccountNo}</p>
                                                                            </Option>)
                                                                    }
                                                                </Select>
                                                            </Form.Item>
                                                        </td>
                                                        <td className="form_td">
                                                            <Form.Item name={[field.name, 'incomeCustomerBankId']} fieldKey={[field.fieldKey, 'incomeCustomerBankId']} className="common_table_form">
                                                                <Input disabled style={{backgroundColor:'#fff',color:'#000'}}/>
                                                            </Form.Item>
                                                        </td>
                                                        <td className="form_td">
                                                            <Form.Item name={[field.name, 'amount']} fieldKey={[field.fieldKey, 'amount']} className="common_table_form">
                                                                <Input onChange={e=>this.amountChange(e,index)}/>
                                                            </Form.Item>
                                                        </td>
                                                        <td className="form_td">
                                                            <Form.Item>
                                                                <PlusCircleOutlined style={{color: '#ba9152',fontSize:20,position:'relative',top:'14px',left:'20px'}} onClick={()=>{add({
                                                                    expendCustomerNo:'',
                                                                    bankAccountName:'',
                                                                    incomeCustomerNo:'',
                                                                    incomeCustomerBankId:'',
                                                                    amount:'',
                                                                    });
                                                                    this.updateSomeOption(index)
                                                                }}/>
                                                                {
                                                                    index!=0?
                                                                    <MinusCircleOutlined style={{color: '#ba9152',fontSize:20,position:'relative',top:'14px',left:'30px'}} onClick={()=>{remove(field.name);this.removeSomeOption(index)}}/>
                                                                    :null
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
                            <Col span={8}>
                                <Form.Item label="用款凭证：" name="voucher">
                                    <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={fileChange} multiple onPreview={handlePreview}>
                                        <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                                    </Upload>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item label="申请说明：" name="applyRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 3, maxRows: 5 }} placeholder="请输入申请说明" maxLength={200} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelSubmit}>取 消</Button>
                        <Button className="goldBtn" onClick={this.saveForm} loading={this.state.saveLoading}>保 存</Button>
                        <Button className="goldBtn" onClick={this.submitForm} loading={this.state.submitLoading}>提 交</Button>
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
                <Modal title="查看担保品" forceRender visible={this.state.visibles} style={{minWidth:'960px'}} onCancel={this.closeModal}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeModal}>关 闭</Button>,
                    ]}>
                    {
                        (this.state.warrantList||[]).map(element=><div><a className="goldLink" onClick={()=>this.lookWarrentDetail({warrantNo:element.warrantNo})} key={element.warrantNo}>{element.warrantNo}</a></div>)
                    }
                </Modal>
                <Modal title="担保品详情" forceRender visible={this.state.warrentVisible} style={{minWidth:'960px'}} onCancel={this.closeWarrant}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeWarrant}>关 闭</Button>,
                    ]}>
                    {/* 抵押 */}
                    {
                        this.state.detailMsg.type=='MORTGAGE'?<MortgageDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {/* 质押 */}
                    {
                        this.state.detailMsg.type=='PLEDGE'?<PledgeDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {/* 保证 */}
                    {
                        this.state.detailMsg.type=='WARRANT'?<WarrentDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {/* 解除查看 */}
                    {
                        this.state.detailMsg.relieveDetail&&this.state.detailMsg.relieveDetail.applyTime?<ReliveDetail detailMsg={this.state.detailMsg}/>:null
                    }
                </Modal>
            </div>
		)
    }
}
export default withRouter(FinanceApply)
