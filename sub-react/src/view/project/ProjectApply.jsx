import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Select, Popconfirm, DatePicker, Upload, Image } from 'antd';
import moment from 'moment';
import { PlusOutlined } from '@ant-design/icons';
import ProjectDetail from '@view/project/ProjectDetail.jsx'
import Records from '@/components/workFlow/Records.jsx'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { tableStyleFun, filterQueryString, authUrl } from '@public/'
import * as API from '@api/index'
import '@assets/css/public.scss'
import '@assets/css/projectApply.scss'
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
                width:180,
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
                render:(text,record,index)=>this.formatterType(text)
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
                    `${record.termNum||''}${record.termUnit=='MONTH'?'月':''}`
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
                width:180,
            },
            {
                title: '状态',
                dataIndex: 'statusStr',
                key: 'statusStr',
                width:100,
            },
            {
                title: '操作',
                dataIndex: 'projectNo',
                key: 'projectNo',
                width:200,
                fixed: 'right',
                render:(text,record,index)=>
                    <div>
                        {
                            
                            (record.applyStatus=='1'&&record.operationType!='ADD_UPDATE')||(record.applyStatus=='2'&&record.status!='2')||(record.applyStatus=='0'&&record.processTaskType=='START_NODE')||record.status==1?<>
                                {
                                    ishasBtn(this.props.location.state,'发起合同')?<Button type="link" className="goldLink" size="small" onClick={()=>this.goContract(record)}>发起合同</Button>:null
                                }
                                {
                                    ishasBtn(this.props.location.state,'发起用款')?<Button type="link" className="goldLink" size="small" onClick={()=>this.goFinance(record)}>发起用款</Button>:null
                                }
                            </>:null
                        }
                        {
                            (record.applyStatus=='2'&&record.status!='2')?<>
                            {
                                ishasBtn(this.props.location.state,'还款')?<Button type="link" className="goldLink" size="small" onClick={()=>this.repay(record)}>还款</Button>:null
                            }
                            </>:null
                        }
                        {
                            record.status=='1'&&record.applyStatus!='1'?<>
                            {
                                ishasBtn(this.props.location.state,'结束')?<Button type="link" className="goldLink" size="small" onClick={()=>this.finish(record)}>结束</Button>:null
                            }
                            </>:null
                        }
                        {
                            (record.applyStatus!='0')&&ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>:null
                        }
                        {
                            record.applyStatus=='0'?
                                <>
                                    {
                                        ishasBtn(this.props.location.state,'编辑')?<Button type="link" className="goldLink" size="small" onClick={()=>this.addOrOther(record)}>{record.processTaskType=='START_NODE'?'申请':'编辑'}</Button>:null
                                    }
                                    <Popconfirm
                                        title={`请确认是否删除${record.name}项目！`}
                                        onConfirm={()=>this.deleteProject(record)}
                                        okText="确 定"
                                        cancelText="取 消"
                                    >
                                        {
                                            ishasBtn(this.props.location.state,'删除')&&record.processTaskType!='START_NODE'?<Button type="link" className="goldLink" size="small">删除</Button>:null
                                        }
                                    </Popconfirm>
                                </>
                            :null
                        }
                        <Button type="link" className="goldLink" size="small">补充</Button>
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
            projectName:'',
            status:'',
        },
        showToggle:1,
        rowData:'',
        dialogTitle:'项目申请',
        typeOptions:[
            {
                label:'权益类-可转债',
                value:'EQUITY_KZZ',
            },
            {
                label:'权益类-可交债',
                value:'EQUITY_KJZ',
            },
            {
                label:'权益类-股票',
                value:'EQUITY_GP',
            },
            {
                label:'债项类-房产类',
                value:'DEBT_HOUSE',
            },
            {
                label:'债项类-非房产类',
                value:'DEBT_NOT_HOUSE',
            }
        ],
        typeOption:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'权益类-可转债',
                value:'EQUITY_KZZ',
            },
            {
                label:'权益类-可交债',
                value:'EQUITY_KJZ',
            },
            {
                label:'权益类-股票',
                value:'EQUITY_GP',
            },
            {
                label:'债项类-房产类',
                value:'DEBT_HOUSE',
            },
            {
                label:'债项类-非房产类',
                value:'DEBT_NOT_HOUSE',
            }
        ],
        statusOption:[
            {
                label:'全部',
                value:'',
            },
            // {
            //     label:'草稿',
            //     value:0,
            // },
            // {
            //     label:'审批中',
            //     value:1,
            // },
            // {
            //     label:'审批不通过',
            //     value:2,
            // },
            {
                label:'存续',
                value:3,
            },
            {
                label:'结束',
                value:4,
            },
        ],
        financeOption:[
            {
                label:'委托贷款',
                value:'ENTRUSTED_LOAN',
            },
            {
                label:'明股实债',
                value:'STOCK_DEBT',
            },
        ],
        repayOption:[
            {
                label:'按季付息，到期还本',
                value:'AJFX_DQHB',
            },
            {
                label:'按月付息，到期还本',
                value:'AYFX_DQHB',
            },
            {
                label:'等额本金',
                value:'DEBJ',
            },
            {
                label:'等额本息',
                value:'DEBX',
            },
            {
                label:'一次性还本付息',
                value:'YCX',
            },
        ],
        curOption:[],
        typeShow:true,
        dueDiligenceFileList:[],
        materialFileList:[],
        isEqual:false,
        curTypeShow:'COMPANY',
        objPath:{
            certPath:'',
            actualPath:'',
            legalPath:'',
        },
        totalAmount:0,
        detailMsg:'',
        repayMsg:'',
        financeMsg:'',
        contractMsg:'',
        overMsg:'',
        parentState:'',
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
    async componentDidMount(){
        this.setState({
            parentState:this.$ProjectDetail.state
        })
        if(this.getQueryStr()&&this.getQueryStr().visible=='show'){
            await this.addItem(1);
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
    goFinance = record => {
        this.props.history.push({
            pathname : '/finance/financeapply',
            search : `?visible=show&relatedType=PROJECT&projectName=${record.name}&projectNo=${record.projectNo}`
        })
    }
    goContract = record => {
        this.props.history.push({
            pathname : '/contract/apply',
            search : `?visible=show&relatedType=project&projectName=${record.name}&projectNo=${record.projectNo}&projectId=${record.id}&termNum=${record.termNum}&amount=${record.amount}`
        })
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
    formatterType = str =>{
        switch(str){
            case 'EQUITY_KZZ':
                return '权益类-可转债'
            case 'EQUITY_KJZ':
                return '权益类-可交债'
            case 'EQUITY_GP':
                return '权益类-股票'
            case 'DEBT_HOUSE':
                return '债项类-房产类'
            case 'DEBT_NOT_HOUSE':
                return '债项类-非房产类'
            default:
                return ''
        }
    }
    formatterData = values => {
        let dueDiligenceReport=[];
        let projectMaterialReport=[];
        (values.dueDiligenceReport?values.dueDiligenceReport.fileList:[]).forEach(element => {
            if(element&&element.response&&element.response.data&&element.response.data.url){
                dueDiligenceReport.push(element.response.data.url);
            }
        });
        (values.projectMaterialReport?values.projectMaterialReport.fileList:[]).forEach(element => {
            if(element&&element.response&&element.response.data&&element.response.data.url){
                projectMaterialReport.push(element.response.data.url);
            }
        });
        return {
            id:this.state.rowData.id||'',
            projectNo:this.state.rowData.projectNo||'',
            name:values.name,
            type:values.type,
            amount:values.amount,
            termNum:values.termNum,
            termUnit:'MONTH',
            processRemark:values.processRemark,
            dueDiligenceReport:dueDiligenceReport.join(','),
            projectMaterialReport:projectMaterialReport.join(','),
            projectRemark:values.projectRemark,
            specialRemark:values.specialRemark,
            projectDebtDetailApply:{
                projectApplyId:values.id,
                projectNo:values.projectNo,
                customerNo:values.customerNo,
                financingType:values.financingType,
                repaymentMethod:values.repaymentMethod,
                yearRate:values.yearRate,
                financingPurpose:values.financingPurpose,
                managementYearRate:values.managementYearRate,
                managementAmount:values.managementAmount,
                managementAmountUnit:'YUAN_MONTH',
                repaymentSource:values.repaymentSource,
                riskControlMethod:values.riskControlMethod,
            },
        }
    }
    saveForm = async () => {
        const values = await this.submitformRef.current.getFieldsValue();
        if(values.name==''||values.name==undefined||values.name==null){
            message.warning('项目名称不能为空');
            return
        }else if(values.type==''||values.type==undefined||values.type==null){
            message.warning('项目类型不能为空');
            return
        }
		API.POST(`/${API.ApiPath}/v1/project/save`,this.formatterData(values)).then(res=>{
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
        if(this.getQueryStr()){
            authUrl('/backlog/createworkflow',this.props)
        }
    }
    submitForm = async () => {
        const values = await this.submitformRef.current.validateFields();
        let submitData = this.formatterData(values);
        if(this.state.rowData.processTaskType=='START_NODE'){//退回申请
            API.GET(`/${API.ApiPath}/v1/approval/common/use/apply/process`,{
                processId:this.state.rowData.processId
            }).then(res=>{
                if(res.code=='000000'){
                    API.POST(`/${API.ApiPath}/v1/project/submit`,submitData).then(res=>{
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
            })
        }else{//正常流程
            API.POST(`/${API.ApiPath}/v1/project/submit`,submitData).then(res=>{
                if(res.code=='000000'){
                    // 退回情况需单独处理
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
        if(this.getQueryStr()){
            authUrl('/backlog/createworkflow',this.props)
        }
    }
    typeChange = async value => {
        const values = await this.submitformRef.current.getFieldsValue();
        await this.submitformRef.current.resetFields();
        this.submitformRef.current.setFieldsValue({
            name:values.name,
            type:values.type,
        })
        let typeIsShow;
        if(value=='DEBT_HOUSE'||value=='DEBT_NOT_HOUSE'){//债项
            typeIsShow=true;
        }else if(value=='EQUITY_KZZ'||value=='EQUITY_KJZ'||value=='EQUITY_GP'){//权益
            typeIsShow=false;
        }
        this.setState({
            typeShow:typeIsShow,
            dueDiligenceFileList:[],
            materialFileList:[],
            isEqual:false,
            curTypeShow:'COMPANY',
            curOption:[],
            objPath:{
                certPath:'',
                actualPath:'',
                legalPath:'',
            },
            totalAmount:0,
        })
    }
    curChange = async value => {
        API.GET(`/${API.ApiPath}/v1/customer/view`,{customerNo:value}).then(async res=>{
            if(res.code=='000000'){
                if(res.data.type=="COMPANY"){//企业
                    await this.submitformRef.current.setFieldsValue({
                        // 法人是否实控人
                        legalActualConsistent:(res.data.actualIdNo==res.data.legalIdNo&&res.data.actualName==res.data.legalName)?'1':'0',
                        // 客户证件号
                        certNumber:res.data.certNumber,
                        // 法人
                        legalName:res.data.legalName,
                        legalIdNo:res.data.legalIdNo,
                        // 实控人
                        actualName:res.data.actualName,
                        actualIdNo:res.data.actualIdNo,
                    })
                    let isEquals;
                    if(res.data.actualIdNo==res.data.legalIdNo&&res.data.actualName==res.data.legalName){//法人、实控人一致
                        isEquals = true;
                    }else{
                        isEquals = false;
                    }
                    this.state.objPath = {
                        certPath:res.data.certPath,
                        actualPath:res.data.actualPath,
                        legalPath:res.data.legalPath,
                    }
                    this.setState({
                        isEqual:isEquals,
                        curTypeShow:res.data.type,
                        objPath:this.state.objPath,
                    })
                }else if(res.data.type=='PERSON'){//个人
                    await this.submitformRef.current.setFieldsValue({
                        // 客户证件号
                        certNumber:res.data.certNumber,
                        // 法人
                        legalName:'',
                        legalIdNo:'',
                        // 实控人
                        actualName:'',
                        actualIdNo:'',
                    })
                    this.state.objPath = {
                        certPath:res.data.certPath,
                        actualPath:'',
                        legalPath:'',
                    }
                    this.setState({
                        isEqual:false,
                        curTypeShow:res.data.type,
                        objPath:this.state.objPath,
                    })
                }
			}else{
                message.error(res.msg);
			}
		})
    }
    getCurOption = async value => {//融资方模糊搜索
		API.POST(`/${API.ApiPath}/v1/customer/list`,{
            searchName:value,
            type:'',
            pageSize:10,
			pageNum:1,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    curOption:res.data.listSearchDTOList||[],
                })
			}else{
                this.setState({
                    curOption:[],
                })
                message.error(res.msg);
			}
		})
    }
    repay = async record => {
        let resData = 0;
        await this.repayFormRef.current.resetFields();
        if(record.processTaskType=='START_NODE'){//退回申请
            await API.GET(`/${API.ApiPath}/v1/project/repayment/apply/view`,{
                projectApplyId:record.id,
            }).then(async res=>{
                if(res.code=='000000'){
                    resData = Number(res.data.principal)+Number(res.data.interest)+Number(res.data.managementAmount)+Number(res.data.penaltyAmount)
                    await this.repayFormRef.current.setFieldsValue({
                        payTime:res.data.payTime?moment(res.data.payTime):'',
                        principal:res.data.principal,
                        interest:res.data.interest,
                        managementAmount:res.data.managementAmount,
                        penaltyAmount:res.data.penaltyAmount,
                        processRemark:res.data.processRemark,
                    });
                }else{
                    message.error(res.msg);
                }
            })
        }
        this.setState({
            totalAmount:resData,
            rowData:record,
            showToggle:5,
        },()=>{
            if(record.processTaskType=='START_NODE'){
                this.$RecordRepay.getList(record.processId);
            }
        })
    }
    moneyChange = async (e,type) => {
        e.persist();
        let val = e.target.value
        const values = await this.repayFormRef.current.getFieldsValue();
        let amount = 0;
        if(val!=''&&val!=undefined&&val!=null&&Object.prototype.toString.call(Number(val)).includes('Number')){
            switch(Number(type)){
                case 1:
                    amount = Number(val)+Number(values.interest||0)+Number(values.managementAmount||0)+Number(values.penaltyAmount||0);
                    break;
                case 2:
                    amount = Number(values.principal||0)+Number(val)+Number(values.managementAmount||0)+Number(values.penaltyAmount||0);
                    break;
                case 3:
                    amount = Number(values.principal||0)+Number(values.interest||0)+Number(val)+Number(values.penaltyAmount||0);
                    break;
                case 4:
                    amount = Number(values.principal||0)+Number(values.interest||0)+Number(val)+Number(values.penaltyAmount||0);
                    break;
            }
        }
        this.setState({
            totalAmount:amount,
        });
    }
    submitRepay = async () => {//还款
        const values = await this.repayFormRef.current.validateFields();
		API.POST(`/${API.ApiPath}/v1/project/repayment/submit`,{
			id:this.state.rowData.id,
			projectNo:this.state.rowData.projectNo,
			projectApplyId:values.projectApplyId,
			payTime:values.payTime?moment(values.payTime || '').valueOf():'',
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
    finish = async record => {
        await this.finishFormRef.current.resetFields();
        if(record.processTaskType=='START_NODE'){//退回申请
            API.GET(`/${API.ApiPath}/v1/project/over/apply/view`,{
                projectApplyId:record.id,
            }).then(async res=>{
                if(res.code=='000000'){
                    await this.finishFormRef.current.setFieldsValue({
                        overTime:res.data.overTime?moment(res.data.overTime):'',
                        processRemark:res.data.processRemark,
                    });
                }else{
                    message.error(res.msg);
                }
            })
        }
        this.setState({
            rowData:record,
            showToggle:4,
        },()=>{
            if(record.processTaskType=='START_NODE'){
                this.$RecordFinish.getList(record.processId);
            }
        })
    }
    submitFinish = async () => {//结束
        const values = await this.finishFormRef.current.validateFields();
		API.POST(`/${API.ApiPath}/v1/project/over/submit`,{
			projectApplyId:this.state.rowData.id,
			projectNo:this.state.rowData.projectNo,
			overTime:values.overTime?moment(values.overTime || '').valueOf():'',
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
		API.GET(`/${API.ApiPath}/v1/project/delete`,{
			projectApplyId:record.id,
		}).then(res=>{
            if(res.code=='000000'){
                this.getList();
                message.success(res.msg);
			}else{
                message.error(res.msg);
			}
		})
    }
    addOrOther = record => {
        if(record.operationType=='ADD_UPDATE'){//新增退回申请、编辑
            this.addItem(2,record)
        }else if(record.operationType=='OVER'){//结束退回申请
            this.finish(record)
        }else if(record.operationType=='REPAYMENT'){//还款退回申请
            this.repay(record)
        }
    }
    addItem = async (type,record) => {
        await this.submitformRef.current.resetFields();
        this.setState({
            dialogTitle:type==1?'项目申请':'编辑项目',
            rowData:record || {},
            showToggle:3,
            dueDiligenceFileList:[],
            materialFileList:[],
            isEqual:false,
            curTypeShow:'COMPANY',
            curOption:[],
            typeShow:true,
            objPath:{
                certPath:'',
                actualPath:'',
                legalPath:'',
            }
        })
        if(type==2){
            API.GET(`/${API.ApiPath}/v1/project/apply/view`,{projectApplyId:record.id}).then(async res=>{
                if(res.code=='000000'){
                    if(record.processTaskType=='START_NODE'){
                        this.$RecordBack.getList(res.data.processId);
                    }
                    let fileNewArr = [];
                    let fileNewArrs = [];
                    let fileArr = res.data.dueDiligenceReport?res.data.dueDiligenceReport.split(','):[];
                    let fileArrs = res.data.projectMaterialReport?res.data.projectMaterialReport.split(','):[];
                    if(res.data.dueDiligenceReport){
                        (fileArr||[]).forEach(element=>{
                            fileNewArr.push({
                                status:'done',
                                name:filterQueryString(element),
                                url:element,
                                response:{
                                    code:'000000',
                                    data:{
                                        url:element,
                                    }
                                }
                            })
                        })
                    }
                    if(res.data.projectMaterialReport){
                        (fileArrs||[]).forEach(element=>{
                            fileNewArrs.push({
                                status:'done',
                                name:filterQueryString(element),
                                url:element,
                                response:{
                                    code:'000000',
                                    data:{
                                        url:element,
                                    }
                                }
                            })
                        })
                    }
                    await this.typeChange(res.data.type);
                    await this.submitformRef.current.setFieldsValue({
                        name:res.data.name,
                        type:res.data.type,
                        customerNo:res.data.projectDebtDetailApply?res.data.projectDebtDetailApply.customerNo:'',
                        amount:res.data.amount,
                        termNum:res.data.termNum,
                        financingType:res.data.projectDebtDetailApply?res.data.projectDebtDetailApply.financingType:'',
                        repaymentMethod:res.data.projectDebtDetailApply?res.data.projectDebtDetailApply.repaymentMethod:'',
                        yearRate:res.data.projectDebtDetailApply?res.data.projectDebtDetailApply.yearRate:'',
                        financingPurpose:res.data.projectDebtDetailApply?res.data.projectDebtDetailApply.financingPurpose:'',
                        managementYearRate:res.data.projectDebtDetailApply?res.data.projectDebtDetailApply.managementYearRate:'',
                        managementAmount:res.data.projectDebtDetailApply?res.data.projectDebtDetailApply.managementAmount:'',
                        repaymentSource:res.data.projectDebtDetailApply?res.data.projectDebtDetailApply.repaymentSource:'',
                        riskControlMethod:res.data.projectDebtDetailApply?res.data.projectDebtDetailApply.riskControlMethod:'',
                        specialRemark:res.data.specialRemark,
                        processRemark:res.data.processRemark,
                        dueDiligenceReport:{fileList:fileNewArr},
                        projectMaterialReport:{fileList:fileNewArrs},
                        projectRemark:res.data.projectRemark,
                    })
                    this.setState({
                        dueDiligenceFileList:fileNewArr,
                        materialFileList:fileNewArrs,
                    })
                    if(res.data.projectDebtDetailApply&&res.data.projectDebtDetailApply.customerName){
                        await this.getCurOption(res.data.projectDebtDetailApply.customerName);
                        this.curChange(res.data.projectDebtDetailApply.customerNo)
                    }
                }else{
                    message.error(res.msg);
                }
            })
        }
    }
	getList = ()=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/project/apply/list`,{
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            projectName:this.state.searchFormValue.name,
            type:this.state.searchFormValue.type,
            status:this.state.searchFormValue.status,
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
            projectName:'',
            status:'',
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
        this.setState({
            showToggle:2,
            rowData:record,
        })
    }  
    getProjectDetail = record => {//项目信息
		API.GET(`/${API.ApiPath}/v1/project/apply/view`,{
			projectApplyId:record.id,
		}).then(res=>{
            if(res.code=='000000'){
                this.$Recordss.getList(res.data.processId);
                this.setState({
                    detailMsg:res.data,
                })
			}else{
                this.setState({
                    detailMsg:'',
                })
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
                    repayMsg:res.data,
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
                this.$Recordss.getList(res.data.processId);
                this.setState({
                    overMsg:res.data,
                })
			}else{
                this.setState({
                    overMsg:[],
                })
			}
		})
    }
    cancelModal = type =>{
        this.setState({
            showToggle:1,
        })
        if(type==1){
            if(this.getQueryStr()){
                authUrl('/backlog/createworkflow',this.props)
            }
        }
    }
	render(){
        const dueDiligenceChange = info => {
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
                dueDiligenceFileList:info.fileList,
            })
        }
        const materialChange = info => {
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
                materialFileList:info.fileList,
            })
        }
        const handlePreview = async file => {
            window.open(file.response.data.url)
        };
		return (
			<div className="projectApply">
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                        <Row>
                            <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:'',status:''}}>
                                <Col>
                                    <Form.Item name="name">
                                        <Input placeholder="请输入项目名称查询"/>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Form.Item name="type" label="类型">
                                        <Select>
                                            {
                                                (this.state.typeOption || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                            }
                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Form.Item name="status" label="状态">
                                        <Select>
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
                                <Col style={{position:'absolute',right:'20px'}}>
                                    <Button className="goldBorderBtn" onClick={() =>this.addItem(1)}>新增</Button>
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
                    <ProjectDetail onRef={(ref)=>{this.$ProjectDetail=ref}} parentFun={this.changeTabState} detailMsg={this.state.detailMsg} repayMsg={this.state.repayMsg} financeMsg={this.state.financeMsg} contractMsg={this.state.contractMsg} overMsg={this.state.overMsg}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancelModal}>关 闭</Button>
                    </div>
                    {
                        this.state.parentState.tabsVal=='0'||this.state.parentState.tabsVal=='5'?<>
                            <p className="fullScreenTitle">
                                <span>审批记录</span>
                                    {
                                        this.state.rowData.applyStatus=='2'?
                                        <span style={{float:'right'}}>
                                            <a className="goldLink" onClick={this.downRecord}>下载</a>
                                            <a className="goldLink" onClick={this.downReport}>批单</a>
                                        </span>:null
                                    }
                            </p>
                            <Records onRef={ref => this.$Recordss=ref}/>
                        </>:null
                    }
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">{this.state.dialogTitle}</p>
                    <Form ref={this.submitformRef} name="submitform" onFinish={this.submitForm} className="common_formStyle accountForm">
                        <Row>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="项目名称：" name="name" rules={[{ required: true, message: '项目名称不能为空' }]}>
                                    <Input placeholder="请输入"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="业务类型：" name="type" rules={[{ required: true, message: '业务类型不能为空' }]}>
                                    <Select onChange={this.typeChange}>
                                        {
                                            (this.state.typeOptions || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}></Col>
                        </Row>
                        {
                            this.state.typeShow?
                                <>
                                    <Row>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="融资方名称：" name="customerNo" rules={[{ required: true, message: '融资方名称不能为空' }]}>
                                                <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value)} onChange={value=>this.curChange(value)}>
                                                    {
                                                        (this.state.curOption||[]).map(item=><Option value={item.customerNo} key={item.customerNo} type={item.type}>{item.name}</Option>)
                                                    }
                                                </Select>                               
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="融资方证件号：" name="certNumber" rules={[{ required: true, message: '融资方证件号不能为空' }]}>
                                                <Input disabled/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}></Col>
                                        {
                                            this.state.curTypeShow=='COMPANY'?
                                            <>
                                                <Col xl={{span:8}} lg={{span:12}}>
                                                    <Form.Item label="法人名称：" name="legalName" rules={[{ required: true, message: '法人名称不能为空' }]}>
                                                        <Input disabled/>
                                                    </Form.Item>
                                                </Col>
                                                <Col xl={{span:8}} lg={{span:12}}>
                                                    <Form.Item label="法人证件号：" name="legalIdNo" rules={[{ required: true, message: '法人证件号不能为空' }]}>
                                                        <Input disabled/>
                                                    </Form.Item>
                                                </Col>
                                                <Col xl={{span:8}} lg={{span:12}}>
                                                    <Form.Item label="法人是否实控人：" name="legalActualConsistent" rules={[{ required: true, message: '不能为空' }]}>
                                                        <Select disabled showArrow={false}>
                                                            <Option value="0">否</Option>
                                                            <Option value="1">是</Option>
                                                        </Select>    
                                                    </Form.Item>
                                                </Col>
                                                {
                                                    this.state.isEqual?null:
                                                    <>
                                                        <Col xl={{span:8}} lg={{span:12}}>
                                                            <Form.Item label="实控人名称：" name="actualName">
                                                            <Input disabled/>
                                                            </Form.Item>
                                                        </Col>
                                                        <Col xl={{span:8}} lg={{span:12}}>
                                                            <Form.Item label="实控人证件号：" name="actualIdNo">
                                                                <Input disabled/>
                                                            </Form.Item>
                                                        </Col>
                                                    </>
                                                }
                                            </>:null
                                        }
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="融资金额：" name="amount" rules={[{ required: true, message: '融资金额不能为空' }]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="融资期限：" name="termNum" rules={[{ required: true, message: '融资期限不能为空' }]}>
                                                <Input placeholder="请输入" suffix="月"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="融资方式：" name="financingType" rules={[{ required: true, message: '融资方式不能为空' }]}>
                                                <Select>
                                                    {
                                                        (this.state.financeOption || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>                                
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="还款方式：" name="repaymentMethod" rules={[{ required: true, message: '还款方式不能为空' }]}>
                                                <Select>
                                                    {
                                                        (this.state.repayOption || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>  
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="年化收益率：" name="yearRate" rules={[{ required: true, message: '年化收益率不能为空' }]}>
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="融资用途：" name="financingPurpose" rules={[{ required: true, message: '融资用途不能为空' }]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="管理费率：" name="managementYearRate">
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="管理费用" name="managementAmount">
                                                <Input placeholder="请输入" suffix="元/月"/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="还款来源：" name="repaymentSource" rules={[{ required: true, message: '还款来源不能为空' }]} className="textareaForm">
                                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={500} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="风控措施：" name="riskControlMethod" rules={[{ required: true, message: '风控措施不能为空' }]} className="textareaForm">
                                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={500} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="特殊事项：" name="specialRemark" className="textareaForm">
                                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={500} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="申请说明：" name="processRemark" rules={[{ required: true, message: '申请说明不能为空' }]} className="textareaForm">
                                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={500} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    {
                                        this.state.objPath.certPath?
                                        <Row>
                                            <Col span={24}>
                                                <Form.Item label="营业执照：" >
                                                    {
                                                        (this.state.objPath.certPath.split(',') || []).map(element=>
                                                            <Image width={200} src={element} key={element}/>
                                                        )
                                                    }
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                        :null
                                    }
                                    {
                                        this.state.curTypeShow=='COMPANY'?<>
                                            {
                                                this.state.objPath.legalPath?
                                                <Row>
                                                    <Col span={24}>
                                                        <Form.Item label="法人身份证：">
                                                            {
                                                                (this.state.objPath.legalPath.split(',') || []).map(element=>
                                                                    <Image width={200} src={element} key={element}/>
                                                                )
                                                            }
                                                        </Form.Item>
                                                    </Col>
                                                </Row>
                                                :null
                                            }
                                            {
                                                this.state.objPath.actualPath&&!this.state.isEqual?
                                                <Row>
                                                    <Col span={24}>
                                                        <Form.Item label="实控人身份证：">
                                                            {
                                                                (this.state.objPath.actualPath.split(',') || []).map(element=>
                                                                    <Image width={200} src={element} key={element}/>
                                                                )
                                                            }
                                                        </Form.Item>
                                                    </Col>
                                                </Row>
                                                :null
                                            }
                                        </>:null
                                    }
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="尽调报告：" name="dueDiligenceReport" rules={[{ required: true, message: '尽调报告不能为空' }]}>
                                                <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.dueDiligenceFileList} onChange={dueDiligenceChange} onPreview={handlePreview} multiple listType="picture-card">
                                                    {this.state.dueDiligenceFileList.length >= 3 ? null : <PlusOutlined/>}
                                                </Upload>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="项目材料：" name="projectMaterialReport">
                                                <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.materialFileList} onChange={materialChange} onPreview={handlePreview} multiple listType="picture-card">
                                                    {this.state.materialFileList.length >= 10 ? null : <PlusOutlined/>}
                                                </Upload>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </>
                            :<>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="投资标的：" name="projectRemark" rules={[{ required: true, message: '投资标的不能为空' }]} className="textareaForm">
                                            <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={200} showCount/>
                                        </Form.Item>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col xl={{span:8}} lg={{span:12}}>
                                        <Form.Item label="投资周期：" name="termNum" rules={[{ required: true, message: '投资周期不能为空' }]}>
                                            <Input placeholder="请输入" suffix="月"/>
                                        </Form.Item>
                                    </Col>
                                    <Col xl={{span:8}} lg={{span:12}}>
                                        <Form.Item label="投资金额：" name="amount" rules={[{ required: true, message: '投资金额不能为空' }]}>
                                            <Input placeholder="请输入" suffix="元"/>
                                        </Form.Item>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="特殊事项：" name="specialRemark" className="textareaForm">
                                            <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={500} showCount/>
                                        </Form.Item>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="申请说明：" name="processRemark" rules={[{ required: true, message: '申请说明不能为空' }]} className="textareaForm">
                                            <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={500} showCount/>
                                        </Form.Item>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="尽调报告：" name="dueDiligenceReport" rules={[{ required: true, message: '尽调报告不能为空' }]}>
                                            <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.dueDiligenceFileList} onChange={dueDiligenceChange} onPreview={handlePreview} multiple listType="picture-card">
                                                {this.state.dueDiligenceFileList.length >= 3 ? null : <PlusOutlined/>}
                                            </Upload>
                                        </Form.Item>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="项目材料：" name="projectMaterialReport">
                                            <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.materialFileList} onChange={materialChange} onPreview={handlePreview} multiple listType="picture-card">
                                                {this.state.materialFileList.length >= 3 ? null : <PlusOutlined/>}
                                            </Upload>
                                        </Form.Item>
                                    </Col>
                                </Row>
                            </>
                        }
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={()=>this.cancelModal(1)}>取 消</Button>
                        {
                            this.state.rowData.processTaskType!='START_NODE'?<Button className="defaultBtn" onClick={this.saveForm}>保 存</Button>:null
                        }
                        <Button className="goldBtn" onClick={this.submitForm}>提 交</Button>
                    </div>
                    {
                        this.state.rowData.processTaskType=='START_NODE'?
                        <>
                            <p className="fullScreenTitle">审批记录</p>
                            <Records onRef={ref => this.$RecordBack=ref}/>
                        </>
                        :null
                    }
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==4?'':'none'}`}}>
                    <p className="fullScreenTitle">登记结束</p>
                    <Form ref={this.finishFormRef} name="finishForm" onFinish={this.submitFinish} className="common_formStyle accountForm">
                        <Row>
                            <Col span={12}>
                                <Form.Item label="项目名称：">
                                    <span style={{lineHeight:'40px'}}>{this.state.rowData.name}</span>
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item label="结束日期：" name="overTime" rules={[{ required: true, message: '不能为空' }]}>
                                    <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                                </Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="结束原因：" name="processRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入结束原因" maxLength={200} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>关 闭</Button>
                        <Button className="goldBtn" onClick={this.submitFinish}>提 交</Button>
                    </div>
                    {
                        this.state.rowData.processTaskType=='START_NODE'?
                        <>
                            <p className="fullScreenTitle">审批记录</p>
                            <Records onRef={ref => this.$RecordFinish=ref}/>
                        </>
                        :null
                    }
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==5?'':'none'}`}}>
                    <p className="fullScreenTitle">还款登记</p>
                    <Form ref={this.repayFormRef} name="repayForm" onFinish={this.submitRepay} className="common_formStyle accountForm">
                        <Row>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="项目名称：">
                                    <span style={{lineHeight:'40px'}}>{this.state.rowData.name}</span>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="还款日期：" name="payTime" rules={[{ required: true, message: '不能为空' }]} >
                                    <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="还款本金：" name="principal" rules={[{ required: true, message: '不能为空' }]} >
                                    <Input placeholder="请输入" suffix="元" onChange={e=>this.moneyChange(e,1)}/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="还款利息：" name="interest" rules={[{ required: true, message: '不能为空' }]} >
                                    <Input placeholder="请输入" suffix="元" onChange={e=>this.moneyChange(e,2)}/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="管理费：" name="managementAmount" rules={[{ required: true, message: '不能为空' }]} >
                                    <Input placeholder="请输入" suffix="元" onChange={e=>this.moneyChange(e,3)}/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="罚息：" name="penaltyAmount" rules={[{ required: true, message: '不能为空' }]} >
                                    <Input placeholder="请输入" suffix="元" onChange={e=>this.moneyChange(e,4)}/>
                                </Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="还款总额：">￥{this.state.totalAmount}元</Form.Item>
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
                    {
                        this.state.rowData.processTaskType=='START_NODE'?
                        <>
                            <p className="fullScreenTitle">审批记录</p>
                            <Records onRef={ref => this.$RecordRepay=ref}/>
                        </>
                        :null
                    }
                </div>
			</div>
		)
    }
}
export default withRouter(ProjectApply)
