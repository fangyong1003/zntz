import React, {Component} from 'react'
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, Tabs, message, Select, Popconfirm, DatePicker } from 'antd';
import { CodeToText, TextToCode } from 'element-china-area-data'
import WarrentDetail from '@view/warrant/WarrentDetail.jsx'
import MortgageDetail from '@view/warrant/MortgageDetail.jsx'
import PledgeDetail from '@view/warrant/PledgeDetail.jsx'
import ReliveDetail from '@view/warrant/ReliveDetail.jsx'
import WorkFlowRecord from '@/components/workFlow/WorkFlowRecord.jsx'
import PledgeEdit from '@/view/warrant/PledgeEdit.jsx'//质押
import MortgageEdit from '@/view/warrant/MortgageEdit.jsx'//抵押
import WarrantEdit from '@/view/warrant/WarrantEdit.jsx'//保证
import { withRouter } from 'react-router-dom'
import moment from 'moment';
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import * as API from '@api/index'
import { tableStyleFun, filterQueryString } from '@public/'
import '@assets/css/public.scss'
import '@assets/css/warrantMine.scss'
const { TabPane } = Tabs;
const { Option } = Select;
const { TextArea } = Input;
class WarrantMine extends Component {
    searchFormRef = React.createRef()
    submitFormRef = React.createRef()
    reliveFormRef = React.createRef()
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
                title: '担保状态',
                dataIndex: 'statusStr',
                key: 'statusStr',
                width:100,
            },
            {
                title: '操作',
                width:150,
                fixed: 'right',
                render:(text,record,index)=>
                    <div>
                        {
                            record.status=='0'&&ishasBtn(this.props.location.state,'编辑')?<Button type="link" className="goldLink" size="small" onClick={()=>{record.operationType=='RELIEVE'?this.toRelieve(record):this.addItem(2,record)}}>{record.processTaskType=='START_NODE'?'申请':'编辑'}</Button>:null
                        }
                        <Popconfirm
                            title={`请确认是否删除该数据`}
                            onConfirm={()=>this.deleteData(record)}
                            okText="确 定"
                            cancelText="取 消"
                        >
                            {
                                record.status=='0'&&record.processTaskType!='START_NODE'&&ishasBtn(this.props.location.state,'删除')?<Button type="link" className="goldLink" size="small">删除</Button>:null
                            }
                        </Popconfirm>
                        {
                            (record.status=='2'&&record.type!='WARRANT'&&ishasBtn(this.props.location.state,'解除'))?<Button type="link" className="goldLink" size="small" onClick={()=>this.toRelieve(record)}>解除</Button>:null
                        }
                        {
                            ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>:null
                        }
                             {
                          (record.status=='0'&&record.processTaskType!='START_NODE')&&ishasBtn(this.props.location.state,'终止')?<Button type="link" className="goldLink" size="small" onClick={()=>this.shutDown(record)}>终止</Button>:null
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
            status:'',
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
                label:'保证',
                value:'WARRANT',
            }
        ],
        typeOptions:[
            {
                label:'抵押',
                value:'MORTGAGE',
            },
            {
                label:'质押',
                value:'PLEDGE',
            },
            {
                label:'保证',
                value:'WARRANT',
            }
        ],
        statusOption:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'草稿',
                value:'0',
            },
            {
                label:'审批中',
                value:'1',
            },
            {
                label:'生效',
                value:'2',
            },
            {
                label:'失败',
                value:'3',
            },
            {
                label:'结束',
                value:'4',
            },
            {
                label:'解除中',
                value:'5',
            },
        ],
        statusOptions:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'已过期',
                value:'4',
            },
        ],
        projectOption:[],
        projectOptions:[],
        titleStr:'新增',
        typeCode:'MORTGAGE',
        reSign:false,

    }
	UNSAFE_componentWillMount(){
        this.getList();
        this.getProjectList();
    }
    deleteData = record => {//删除
		API.POST(`/${API.ApiPath}/v1/warrant/delete`,{
			warrantApplyId:record.warrantApplyId,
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
        this.getProjectLists();
        let typeStr = '新增';
        if(type==2){
            typeStr = '编辑';
        }else if(type==3){
            typeStr = '重签';
        }
        this.setState({
            rowData:record||{type:''},
            typeCode:type==1?'MORTGAGE':record.type,
            showToggle:3,
            titleStr:typeStr,
        },async ()=>{
            if(type==1){//新增
                await this.submitFormRef.current.resetFields();
                //抵押重置变量
                this.$MortgageEdit.resetVal()// 抵押重置变量
                //抵押相关下拉
                this.$MortgageEdit.getCertificateList();
                this.$MortgageEdit.getMortgageType();
                this.$MortgageEdit.getAssessment();
                this.$MortgageEdit.getUseUfructOption();
            }else if(type==2){//编辑
                this.reverseVal(2,record);
            }else if(type==3){//重签
                this.reverseVal(3,record);
            }
        })
    }
    reverseVal = (type,record) => {//回显
        if(type==2){//编辑
            this.setState({
                reSign:false,
            })
        }else if(type==3){//重签
            this.setState({
                reSign:true,
            })
        }
        API.POST(`/${API.ApiPath}/v1/warrant/apply/detail`,{warrantApplyId:record.warrantApplyId}).then(async res=>{
            if(res.code=='000000'){
                if(record.processTaskType=='START_NODE'){
                    this.$RecordBack.getList(record.processId);
                }
                if(record.type=='MORTGAGE'){//抵押
                    let fileArr1 = res.data.certificateReport?res.data.certificateReport.split(','):[];
                    let fileNewArr1 = [];
                    let fileArr2 = res.data.contractFile?res.data.contractFile.split(','):[];
                    let fileNewArr2 = [];
                    let fileArr3 = res.data.assessmentReport?res.data.assessmentReport.split(','):[];
                    let fileNewArr3 = [];
                    if(res.data.certificateReport){
                        (fileArr1||[]).forEach(element=>{
                            fileNewArr1.push({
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
                    if(res.data.contractFile){
                        (fileArr2||[]).forEach(element=>{
                            fileNewArr2.push({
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
                    if(res.data.assessmentReport){
                        (fileArr3||[]).forEach(element=>{
                            fileNewArr3.push({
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
                let landDetail = res.data.lands          
                let formatHouse = [];
                let fileNewArr4 = [];
                let ownerTagArr = [];
                let sameLandArr = [];
                if(Object.prototype.toString.call(res.data.houses).includes('Array')&&res.data.houses.length>0){
                    (res.data.houses||[]).forEach((element,outerIndex)=>{
                        if(element.houseCertificateReport){
                            (element.houseCertificateReport.split(',')|| []).forEach(elements=>{
                                if(fileNewArr4[outerIndex]==null||fileNewArr4[outerIndex]==undefined || !Object.prototype.toString.call(fileNewArr4[outerIndex]).includes('Array')){
                                    fileNewArr4[outerIndex] = [];
                                }
                                fileNewArr4[outerIndex].push({
                                    status:'done',
                                    name:filterQueryString(elements),
                                    url:elements,
                                    response:{
                                        code:'000000',
                                        data:{
                                            url:elements,
                                        }
                                    }
                                })
                            })
                        }
                        let houseProvince = element.houseProvince?(TextToCode[element.houseProvince]?TextToCode[element.houseProvince].code:null):null;
                        let houseCity = element.houseProvince&&element.houseCity?(TextToCode[element.houseProvince][element.houseCity]?TextToCode[element.houseProvince][element.houseCity].code:null):null;
                        let houseCounty = element.houseProvince&&element.houseCity&&element.houseCounty?(TextToCode[element.houseProvince][element.houseCity][element.houseCounty]?TextToCode[element.houseProvince][element.houseCity][element.houseCounty].code:null):null;
                        let landTagVal;
                        if(element.certificateLandTag=='0'){
                            landTagVal = false;
                        }else if(element.certificateLandTag=='1'){
                            landTagVal = true;
                        }
                        let coOwnerTagVal;
                        if(element.coOwnerTag=='0'){
                            coOwnerTagVal = false;
                        }else if(element.coOwnerTag=='1'){
                            coOwnerTagVal = true;
                        }
                        formatHouse.push({
                            houseCertificateNo:element.houseCertificateNo,
                            certificateLandTag:[landTagVal],
                            ownerCustomerNo:element.ownerCustomerNo,
                            coOwnerTag:[coOwnerTagVal],
                            coOwner:element.coOwner?element.coOwner.split(','):[],
                            housePurpose:element.housePurpose,
                            houseArea:element.houseArea,
                            houserAddress:houseProvince&&houseCity&&houseCounty?[houseProvince,houseCity,houseCounty]:[],
                            houseAddressDetail:element.houseAddressDetail,
                            houseRemark:element.houseRemark,
                            houseCertificateReport:{fileList:fileNewArr4[outerIndex]},
                        })
                        sameLandArr[outerIndex] = landTagVal;
                        ownerTagArr[outerIndex] = coOwnerTagVal;
                        this.$MortgageEdit.getCurOptions(element.ownerCustomerName,outerIndex,1);
                        this.$MortgageEdit.getCurOptions('',outerIndex,2);
                    })
                }else{
                    formatHouse = [{
                        houseCertificateNo:'',
                        certificateLandTag:[],
                        ownerCustomerNo:'',
                        coOwnerTag:[],
                        coOwner:[],
                        housePurpose:'',
                        houseArea:'',
                        houserAddress:[],
                        houseAddressDetail:'',
                        houseRemark:'',
                        houseCertificateReport:[],
                    }]
                }
                
                let booleanVal = false;
                if(res.data.assessmentMethod=='INTERNAL_REVIEW'){
                    booleanVal = false;
                }else if(res.data.assessmentMethod=='EXTERNAL_REVIEW'){
                    booleanVal = true;
                }

                let booleanVals = true;
                if(res.data.constructionTag=='0'){
                    booleanVals = true;
                }else if(res.data.constructionTag=='1'){
                    booleanVals = false;
                }
                this.$MortgageEdit.setState({
                    fileList1:fileNewArr1,
                    fileList2:fileNewArr2,
                    fileList3:fileNewArr3,
                    fileList4:fileNewArr4,
                    assRequired:booleanVal,
                    houseRequired:booleanVals,
                    isOwnerArr:ownerTagArr,
                    isSamelandArr:sameLandArr,
                })
                await this.$MortgageEdit.getCurOption(res.data.creditorCustomerName,1)//抵押权人
                await this.$MortgageEdit.getCurOption(res.data.customerName,2)//抵押人
                await this.$MortgageEdit.getCurOption(res.data.landCustomerName,3)//土地使用权人
                // 抵押相关下拉
                this.$MortgageEdit.getCertificateList();
                this.$MortgageEdit.getMortgageType();
                this.$MortgageEdit.getAssessment();
                this.$MortgageEdit.getUseUfructOption();

                let certificateNoF;
                if(type==2){//编辑
                    certificateNoF = res.data.certificateNo;
                }else if(type==3){//重签
                    certificateNoF = '';
                }
                let landProvince = landDetail.landProvince?(TextToCode[landDetail.landProvince]?TextToCode[landDetail.landProvince].code:null):null;
                let landCity = landDetail.landProvince&&landDetail.landCity?(TextToCode[landDetail.landProvince][landDetail.landCity]?TextToCode[landDetail.landProvince][landDetail.landCity].code:null):null;
                let landCounty = landDetail.landProvince&&landDetail.landCity&&landDetail.landCounty?(TextToCode[landDetail.landProvince][landDetail.landCity][landDetail.landCounty]?TextToCode[landDetail.landProvince][landDetail.landCity][landDetail.landCounty].code:null):null;
                await this.submitFormRef.current.setFieldsValue({
                    projectNo:res.data.projectNo,
                    type:res.data.type,
                    certificateNo:certificateNoF,
                    certificateType:res.data.certificateType,
                    constructionTag:res.data.constructionTag,
                    creditorCustomerNo:res.data.creditorCustomerNo,
                    customerNo:res.data.customerNo,
                    customerCardNo:res.data.customerIdNo,
                    warrantMethod:res.data.warrantMethod,
                    contractNo:res.data.contractNo,
                    assessmentMethod:res.data.assessmentMethod,
                    assessmentAmount:res.data.assessmentAmount,
                    amount:res.data.amount,
                    startTime:res.data.startTime?moment(res.data.startTime):'',
                    endTime:res.data.endTime?moment(res.data.endTime):'',
                    certificateReport:{fileList:fileNewArr1},
                    contractFile:{fileList:fileNewArr2},
                    assessmentReport:{fileList:fileNewArr3},
                    remark:res.data.remark,
                    landCertificateNo:landDetail.landCertificateNo,
                    landCustomerNo:landDetail.landCustomerNo,
                    landPurpose:landDetail.landPurpose,
                    landArea:landDetail.landArea,
                    usufructType:landDetail.usufructType,
                    usufructOverTime:landDetail.usufructOverTime?moment(landDetail.usufructOverTime):'',
                    landAddress:landProvince&&landCity&&landCounty?[landProvince,landCity,landCounty]:[],
                    landAddressDetail:landDetail.landAddressDetail,
                    landRemark:landDetail.landRemark,
                    houses:formatHouse,
                });
                }else if(record.type=='PLEDGE'){//质押
                    let fileArr1 = res.data.contractFile?res.data.contractFile.split(','):[];
                    let fileNewArr1 = [];
                    let fileArr2 = res.data.assessmentReport?res.data.assessmentReport.split(','):[];
                    let fileNewArr2 = [];
                    let fileArr3 = res.data.registerReport?res.data.registerReport.split(','):[];
                    let fileNewArr3 = [];
                    let fileArr4 = res.data.otherReport?res.data.otherReport.split(','):[];
                    let fileNewArr4 = [];
                    if(res.data.contractFile){
                        (fileArr1||[]).forEach(element=>{
                            fileNewArr1.push({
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
                    if(res.data.assessmentReport){
                        (fileArr2||[]).forEach(element=>{
                            fileNewArr2.push({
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
                    if(res.data.registerReport){
                        (fileArr3||[]).forEach(element=>{
                            fileNewArr3.push({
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
                    if(res.data.otherReport){
                        (fileArr4||[]).forEach(element=>{
                            fileNewArr4.push({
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
                    let checkVal = true;
                    if(res.data.registerTag=='1'){
                        checkVal = true;
                    }else if(res.data.registerTag=='0'){
                        checkVal = false;
                    }
                    let booleanVal = false;
                    if(res.data.assessmentMethod=='INTERNAL_REVIEW'){
                        booleanVal = false;
                    }else if(res.data.assessmentMethod=='EXTERNAL_REVIEW'){
                        booleanVal = true;
                    }
                    this.$PledgeEdit.setState({
                        fileList1:fileNewArr1,
                        fileList2:fileNewArr2,
                        fileList3:fileNewArr3,
                        fileList4:fileNewArr4,
                        isRequired:checkVal,
                        assRequired:booleanVal,
                    })
                    await this.$PledgeEdit.getCurOption(res.data.customerName,1)//出质人
                    await this.$PledgeEdit.getCurOption(res.data.creditorCustomerName,2)//质权人
                    await this.$PledgeEdit.getCurOption(res.data.debtorCustomerName,3)//债务人
                    // 质押相关下拉
                    this.$PledgeEdit.getAssessment();
                    this.$PledgeEdit.getPledgeType();
                    this.$PledgeEdit.getPledgeMethod();

                    let contractNoF;
                    if(type==2){//编辑
                        contractNoF = res.data.contractNo;
                    }else if(type==3){//重签
                        contractNoF = '';
                    }
                    await this.submitFormRef.current.setFieldsValue({
                        projectNo:res.data.projectNo,
                        type:res.data.type,
                        customerNo:res.data.customerNo,
                        customerCardNo:res.data.customerIdNo,
                        warrantMethod:res.data.warrantMethod,
                        contractNo:contractNoF,
                        creditorCustomerNo:res.data.creditorCustomerNo,
                        debtorCustomerNo:res.data.debtorCustomerNo,
                        pledgeType:res.data.pledgeType,
                        assessmentMethod:res.data.assessmentMethod,
                        assessmentAmount:res.data.assessmentAmount,
                        amount:res.data.amount,
                        startTime:res.data.startTime?moment(res.data.startTime):'',
                        endTime:res.data.endTime?moment(res.data.endTime):'',
                        registerTag:res.data.registerTag,
                        registerNo:res.data.registerNo,
                        assessmentAmount:res.data.assessmentAmount,
                        contractFile:{fileList:fileNewArr1},
                        assessmentReport:{fileList:fileNewArr2},
                        registerReport:{fileList:fileNewArr3},
                        otherReport:{fileList:fileNewArr4},
                        remark:res.data.remark,
                    });
                }else if(record.type=='WARRANT'){//保证
                    let fileArr = res.data.contractFile?res.data.contractFile.split(','):[];
                    let fileNewArr = [];
                    if(res.data.contractFile){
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
                    let contractNoF,startTimeF,endTimeF,contractFileF,fileListF;
                    if(type==2){//编辑
                        contractNoF = res.data.contractNo;
                        startTimeF = res.data.startTime?moment(res.data.startTime):'';
                        endTimeF = res.data.endTime?moment(res.data.endTime):'';
                        contractFileF = {fileList:fileNewArr};
                        fileListF = fileNewArr;
                    }else if(type==3){//重签
                        contractNoF = '';
                        startTimeF = '';
                        endTimeF = '';
                        contractFileF = '';
                        fileListF = [];
                    }
                    this.$WarrantEdit.setState({
                        fileList:fileListF,
                    })
                    await this.$WarrantEdit.getCurOption(res.data.creditorCustomerName,1)//债权人
                    await this.$WarrantEdit.getCurOption(res.data.debtorCustomerName,2)//债务人
                    await this.$WarrantEdit.getCurOption(res.data.customerName,3)//保证人
                    await this.$WarrantEdit.getWarranType();//保证相关下拉
                    await this.submitFormRef.current.setFieldsValue({
                        projectNo:res.data.projectNo,
                        type:res.data.type,
                        creditorCustomerNo:res.data.creditorCustomerNo,
                        debtorCustomerNo:res.data.debtorCustomerNo,
                        customerNo:res.data.customerNo,
                        customerCardNo:res.data.customerIdNo,
                        warrantMethod:res.data.warrantMethod,
                        contractNo:contractNoF,
                        amount:res.data.amount,
                        startTime:startTimeF,
                        endTime:endTimeF,
                        contractFile:contractFileF,
                    });
                }
            }else{
                message.error(res.msg);
            }
        })
    }
    getProjectLists = value => {
		API.POST(`/${API.ApiPath}/v1/project/simple/list`,{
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
                    projectOption:[],
                })
			}
		})
    }
	getList = ()=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/warrant/my/list`,{
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            searchName:this.state.searchFormValue.searchName,
            warrantType:this.state.searchFormValue.warrantType,
            status:this.state.searchFormValue.status,
            projectNo:this.state.searchFormValue.projectNo,
            listType:this.state.tabKey,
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
            searchName:'',
            warrantType:'',
            projectNo:'',
            status:'',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    lookDetail = record =>{
        this.$Recordss.getList(record.processId);
		API.POST(`/${API.ApiPath}/v1/warrant/apply/detail`,{warrantApplyId:record.warrantApplyId}).then(res=>{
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
            showToggle:2,
            rowData:record,
        })
    }
    cancelModal = () =>{
        this.setState({
            showToggle:1,
        })
    }
    tabCallBack = async (key) => {
        let clearForm = {
            searchName:'',
            warrantType:'',
            projectNo:'',
            status:'',
        }
        await this.searchFormRef.current.resetFields();
        this.setState({
            pageNum:1,
            total:0,
            listData:[],
            tabKey:key,
            pageNum:1,
            searchFormValue:clearForm,
        },()=>this.getList())
    }
    submitToProcess = async () => {//提交
        const values = await this.submitFormRef.current.validateFields();
        if(values.type=='MORTGAGE'){//抵押
            this.saveEditMortgage(values,2);
        }else if(values.type=='PLEDGE'){//质押
            this.saveEditPledge(values,2);
        }else if(values.type=='WARRANT'){//保证
            this.saveEditWarrant(values,2);
        }
    }
    submitForm = async () => {
        const values = await this.submitFormRef.current.getFieldsValue();
        if(values.projectNo==''||values.projectNo==undefined||values.projectNo==null){
            message.warning('项目名称不能为空');
            return
        }else if(values.type==''||values.type==undefined||values.type==null){
            message.warning('担保类型不能为空');
            return
        }
        if(this.state.titleStr.includes('新增') || this.state.titleStr.includes('重签')){//新增、重签保存
            if(values.type=='MORTGAGE'){//抵押
                this.saveAddMortgage(values);
            }else if(values.type=='PLEDGE'){//质押
                this.saveAddPledge(values);
    
            }else if(values.type=='WARRANT'){//保证
                this.saveAddWarrant(values);
            }
        }else{//编辑
            if(values.type=='MORTGAGE'){//抵押
                this.saveEditMortgage(values,1);
            }else if(values.type=='PLEDGE'){//质押
                this.saveEditPledge(values,1);
            }else if(values.type=='WARRANT'){//保证
                this.saveEditWarrant(values,1);
            }
        }
    }
    warrantDataFormat = values => {
        let fileArr = [];
        if(values.contractFile){
            values.contractFile.fileList.forEach(element => {
                if(element.response.code=='000000'){
                    fileArr.push(element.response.data.url||'')
                }
            });
        }
        return {
            operationType:this.state.reSign?'READD':'ADD',
            warrantNo:this.state.rowData?this.state.rowData.warrantNo:'',
            projectNo:values.projectNo,
            type:values.type,
            creditorCustomerNo:values.creditorCustomerNo,
            debtorCustomerNo:values.debtorCustomerNo,
            customerNo:values.customerNo,
            warrantMethod:values.warrantMethod,
            contractNo:values.contractNo,
            amount:values.amount,
            startTime:values.startTime?moment(values.startTime||'').format('YYYY-MM-DD'):'',
            endTime:values.endTime?moment(values.endTime||'').format('YYYY-MM-DD'):'',
            contractFile:fileArr.join(','),
        }
    }
    saveEditWarrant  = (values,type) => {//保证重签、编辑保存、提交
        let urlPath = type==1?`/${API.ApiPath}/v1/warrant/update`:`/${API.ApiPath}/v1/warrant/apply`
        if(this.state.rowData.processTaskType=='START_NODE'){//退回申请
            API.GET(`/${API.ApiPath}/v1/approval/common/use/apply/process`,{
                processId:this.state.rowData.processId
            }).then(res=>{
                if(res.code=='000000'){
                    values.processId = this.state.rowData.processId;
                    values.executeId = res.data.executeId;
                    values.executeType = res.data.executeType;
                    API.POST(urlPath,this.warrantDataFormat(values)).then(res=>{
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
            })
        }else{//正常流程
            API.POST(urlPath,this.warrantDataFormat(values)).then(res=>{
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
    }
    saveAddWarrant = values => {//保证新增保存
		API.POST(`/${API.ApiPath}/v1/warrant/add`,this.warrantDataFormat(values)).then(res=>{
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
    pledgeDataFormat = values => {
        let fileArr1 = [];
        let fileArr2 = [];
        let fileArr3 = [];
        let fileArr4 = [];
        if(values.contractFile){
            values.contractFile.fileList.forEach(element => {
                if(element.response.code=='000000'){
                    fileArr1.push(element.response.data.url||'')
                }
            });
        }
        if(values.assessmentReport){
            values.assessmentReport.fileList.forEach(element => {
                if(element.response.code=='000000'){
                    fileArr2.push(element.response.data.url||'')
                }
            });
        }
        if(values.registerReport){
            values.registerReport.fileList.forEach(element => {
                if(element.response.code=='000000'){
                    fileArr3.push(element.response.data.url||'')
                }
            });
        }
        if(values.otherReport){
            values.otherReport.fileList.forEach(element => {
                if(element.response.code=='000000'){
                    fileArr4.push(element.response.data.url||'')
                }
            });
        }
        return {
            operationType:this.state.reSign?'READD':'ADD',
            warrantNo:this.state.rowData?this.state.rowData.warrantNo:'',
            projectNo:values.projectNo,
            type:values.type,
            customerNo:values.customerNo,
            warrantMethod:values.warrantMethod,
            contractNo:values.contractNo,
            creditorCustomerNo:values.creditorCustomerNo,
            debtorCustomerNo:values.debtorCustomerNo,
            pledgeType:values.pledgeType,
            assessmentMethod:values.assessmentMethod,
            assessmentAmount:values.assessmentAmount,
            amount:values.amount,
            startTime:values.startTime?moment(values.startTime||'').format('YYYY-MM-DD'):'',
            endTime:values.endTime?moment(values.endTime||'').format('YYYY-MM-DD'):'',
            registerTag:values.registerTag,
            registerNo:values.registerNo,
            assessmentAmount:values.assessmentAmount,
            contractFile:fileArr1.join(','),
            assessmentReport:fileArr2.join(','),
            registerReport:fileArr3.join(','),
            otherReport:fileArr4.join(','),
            remark:values.remark,
        }
    }
    saveEditPledge = (values,type) => {//质押重签、编辑保存、提交
        let urlPath = type==1?`/${API.ApiPath}/v1/warrant/pledge/update`:`/${API.ApiPath}/v1/warrant/pledge/apply`
        if(this.state.rowData.processTaskType=='START_NODE'){//退回申请
            API.GET(`/${API.ApiPath}/v1/approval/common/use/apply/process`,{
                processId:this.state.rowData.processId
            }).then(res=>{
                if(res.code=='000000'){
                    values.processId = this.state.rowData.processId;
                    values.executeId = res.data.executeId;
                    values.executeType = res.data.executeType;
                    API.POST(urlPath,this.pledgeDataFormat(values)).then(res=>{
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
            })
        }else{//正常流程
            API.POST(urlPath,this.pledgeDataFormat(values)).then(res=>{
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
    }
    saveAddPledge = values => {//质押新增保存
		API.POST(`/${API.ApiPath}/v1/warrant/pledge/add`,this.pledgeDataFormat(values)).then(res=>{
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
    objectValueAllEmpty = (object) => {
        let isEmpty = true;
        Object.keys(object).forEach(function(objKey){
            if(object[objKey] != null && object[objKey] != "" && object[objKey] != undefined){
                isEmpty = false;
            }
        });
        if(isEmpty){//值全为空
            return true;
        }
        return false;
    }
    mortgageDataFormat = values => {
        let fileArr1 = [];
        let fileArr2 = [];
        let fileArr3 = [];
        if(values.certificateReport){
            values.certificateReport.fileList.forEach(element => {
                if(element.response.code=='000000'){
                    fileArr1.push(element.response.data.url||'')
                }
            });
        }
        if(values.contractFile){
            values.contractFile.fileList.forEach(element => {
                if(element.response.code=='000000'){
                    fileArr2.push(element.response.data.url||'')
                }
            });
        }
        if(values.assessmentReport){
            values.assessmentReport.fileList.forEach(element => {
                if(element.response.code=='000000'){
                    fileArr3.push(element.response.data.url||'')
                }
            });
        }
        let formatHouse = [];
        if(values.houses){
            let fileArr4 = [];
            values.houses.forEach((element,outerIndex)=>{
                if(element.houseCertificateReport){
                    (element.houseCertificateReport.fileList||[]).forEach(elements => {
                        if(elements.response.code=='000000'){
                            if(fileArr4[outerIndex]==null||fileArr4[outerIndex]==undefined || !Object.prototype.toString.call(fileArr4[outerIndex]).includes('Array')){
                                fileArr4[outerIndex] = [];
                            }
                            fileArr4[outerIndex].push(elements.response.data.url||'')
                        }
                    });
                }
                let landTagVal = '';
                if(element.certificateLandTag[0]==true){
                    landTagVal = 1;
                }
                let coOwnerTagVal = '';
                if(element.coOwnerTag[0]==true){
                    coOwnerTagVal = 1;
                }
                if(!this.objectValueAllEmpty(element)){//房屋数据不能全空
                    formatHouse.push({
                        houseCertificateNo:element.houseCertificateNo,
                        certificateLandTag:landTagVal || 0,
                        ownerCustomerNo:element.ownerCustomerNo,
                        coOwnerTag:coOwnerTagVal || 0,
                        coOwner:element.coOwner.join(','),
                        housePurpose:element.housePurpose,
                        houseArea:element.houseArea,
                        houseProvince:element.houserAddress&&element.houserAddress[0]?CodeToText[element.houserAddress[0]]:'',
                        houseCity:element.houserAddress&&element.houserAddress[1]?CodeToText[element.houserAddress[1]]:'',
                        houseCounty:element.houserAddress&&element.houserAddress[2]?CodeToText[element.houserAddress[2]]:'',
                        houseAddressDetail:element.houseAddressDetail,
                        houseRemark:element.houseRemark,
                        houseCertificateReport:fileArr4[outerIndex]?fileArr4[outerIndex].join(','):'',
                    })
                }
            })
        }
        return {
            operationType:this.state.reSign?'READD':'ADD',
            warrantNo:this.state.rowData?this.state.rowData.warrantNo:'',
            projectNo:values.projectNo,
            type:values.type,
            certificateNo:values.certificateNo,
            certificateType:values.certificateType,
            constructionTag:values.constructionTag,
            creditorCustomerNo:values.creditorCustomerNo,
            customerNo:values.customerNo,
            warrantMethod:values.warrantMethod,
            contractNo:values.contractNo,
            assessmentMethod:values.assessmentMethod,
            assessmentAmount:values.assessmentAmount,
            amount:values.amount,
            startTime:values.startTime?moment(values.startTime||'').format('YYYY-MM-DD'):'',
            endTime:values.endTime?moment(values.endTime||'').format('YYYY-MM-DD'):'',
            certificateReport:fileArr1.join(','),
            contractFile:fileArr2.join(','),
            assessmentReport:fileArr3.join(','),
            remark:values.remark,
            lands:{
                landCertificateNo:values.landCertificateNo,
                landCustomerNo:values.landCustomerNo,
                landPurpose:values.landPurpose,
                landArea:values.landArea,
                usufructType:values.usufructType,
                usufructOverTime:values.usufructOverTime?moment(values.usufructOverTime||'').format('YYYY-MM-DD'):'',
                landProvince:values.landAddress&&values.landAddress[0]?CodeToText[values.landAddress[0]]:'',
                landCity:values.landAddress&&values.landAddress[1]?CodeToText[values.landAddress[1]]:'',
                landCounty:values.landAddress&&values.landAddress[2]?CodeToText[values.landAddress[2]]:'',
                landAddressDetail:values.landAddressDetail,
                landRemark:values.landRemark,
            },
            houses:formatHouse,
        }
    }
    saveEditMortgage = (values,type) => {//抵押重签、编辑保存、提交
        let urlPath = type==1?`/${API.ApiPath}/v1/warrant/mortgage/update`:`/${API.ApiPath}/v1/warrant/mortgage/apply`
        if(this.state.rowData.processTaskType=='START_NODE'){//退回申请
            API.GET(`/${API.ApiPath}/v1/approval/common/use/apply/process`,{
                processId:this.state.rowData.processId
            }).then(res=>{
                if(res.code=='000000'){
                    values.processId = this.state.rowData.processId;
                    values.executeId = res.data.executeId;
                    values.executeType = res.data.executeType;
                    API.POST(urlPath,this.mortgageDataFormat(values)).then(res=>{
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
            })
        }else{//正常流程
            API.POST(urlPath,this.mortgageDataFormat(values)).then(res=>{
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
    }
    saveAddMortgage = values => {//抵押新增保存
		API.POST(`/${API.ApiPath}/v1/warrant/mortgage/add`,this.mortgageDataFormat(values)).then(res=>{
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
    typeChange = async value => {
        await this.submitFormRef.current.setFieldsValue({warrantMethod:''});
        this.setState({
            typeCode:value,
        },()=>{
            if(value=='MORTGAGE'){//抵押相关下拉
                this.$MortgageEdit.getCertificateList();
                this.$MortgageEdit.getMortgageType();
                this.$MortgageEdit.getAssessment();
                this.$MortgageEdit.getUseUfructOption();
                this.$MortgageEdit.resetVal()// 抵押重置变量
            }else if(value=='PLEDGE'){//质押相关下拉
                this.$PledgeEdit.getAssessment();
                this.$PledgeEdit.getPledgeType();
                this.$PledgeEdit.getPledgeMethod();
                this.$PledgeEdit.resetVal()// 质押重置变量
            }else if(value=='WARRANT'){//保证相关下拉
                this.$WarrantEdit.getWarranType();
                this.$WarrantEdit.resetVal()// 保证重置变量
            }
        })
    }
    toRelieve = async record => {//解除
        await this.reliveFormRef.current.resetFields();
        if(record.processTaskType=='START_NODE'){//退回申请
            API.POST(`/${API.ApiPath}/v1/warrant/apply/detail`,{warrantApplyId:record.warrantApplyId}).then(async res=>{
                if(res.code=='000000'){
                    await this.reliveFormRef.current.setFieldsValue({
                        overTime:moment(res.data.relieveDetail?res.data.relieveDetail.applyTime:''),
                        processRemark:res.data.relieveDetail?res.data.relieveDetail.remark:'',
                    });
                }else{
                    message.error(res.msg);
                }
            })
        }
        this.setState({
            showToggle:4,
            rowData:record,
        },()=>{
            if(record.processTaskType=='START_NODE'){
                this.$RecordRelive.getList(record.processId);
            }
        })
    }
    submitRelive = async () => {
        const values = await this.reliveFormRef.current.validateFields();
		API.POST(`/${API.ApiPath}/v1/warrant/relieve/apply`,{
			warrantNo:this.state.rowData.warrantNo,
			overTime:values.overTime?moment(values.overTime).format('YYYY-MM-DD'):'',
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
    resignUpdate = () => {//重签
        this.addItem(3,this.state.rowData);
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
      API.GET(`/${API.ApiPath}/warrant/approval/stop`,{
        applyId: this.state.rowData.id,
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

	render(){
		return (
			<div className="warrantMine">
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Tabs defaultActiveKey="1" onChange={this.tabCallBack} className="common_tab_card">
                        <TabPane tab="生效中" key="1">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{warrantType:'',projectNo:'',status:''}}>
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
                                            <Form.Item name="status" label="状态：">
                                                <Select>
                                                    {
                                                        (this.state.statusOption||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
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
                                        <Col style={{marginLeft:'auto'}}>
                                            <Button onClick={()=>this.addItem(1)} className="goldBorderBtn">新增</Button>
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
                        <TabPane tab="已过期" key="2">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{warrantType:'',projectNo:'',status:''}}>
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
                                            <Form.Item name="status" label="状态：">
                                                <Select>
                                                    {
                                                        (this.state.statusOptions||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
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
                    {
                        this.state.rowData.status=='2'?
                        <Row style={{marginTop:'20px'}}>
                            <Col span={24}>
                                <Button  className="goldBorderBtn" onClick={this.resignUpdate}>重签{this.state.rowData.typeStr}</Button>
                            </Col>
                        </Row>:null
                    }
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancelModal}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <WorkFlowRecord onRef={ref => this.$Recordss=ref}/>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">{this.state.titleStr}担保品</p>                   
                    <Form ref={this.submitFormRef} name="submitForm" onFinish={this.submitToProcess} className="common_formStyle accountForm" 
                        initialValues={
                            {
                                'type':'MORTGAGE',
                                'houses':[{
                                    houseCertificateNo:'',
                                    certificateLandTag:[],
                                    ownerCustomerNo:'',
                                    coOwnerTag:[],
                                    coOwner:[],
                                    housePurpose:'',
                                    houseArea:'',
                                    houserAddress:[],
                                    houseAddressDetail:'',
                                    houseRemark:'',
                                    houseCertificateReport:[],
                                }]
                    }}>
                        <Row>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="项目名称：" name="projectNo" rules={[{ required: true, message: '不能为空' }]}>
                                    <Select showSearch filterOption={false} onSearch={value=>this.getProjectLists(value)} disabled={(this.state.titleStr.includes('编辑')||this.state.titleStr.includes('重签'))?true:false}>
                                        {
                                            (this.state.projectOptions||[]).map(item=><Option value={item.projectNo} key={item.projectNo}>{item.name}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="担保类型：" name="type" rules={[{ required: true, message: '不能为空' }]}>
                                    <Select onChange={this.typeChange} disabled={(this.state.titleStr.includes('编辑')||this.state.titleStr.includes('重签'))?true:false}>
                                        {
                                            (this.state.typeOptions||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            {/* 抵押 */}
                            {
                                this.state.typeCode=='MORTGAGE'?<MortgageEdit setFormVal={this.submitFormRef} onRef={(ref)=> {this.$MortgageEdit=ref}} fatherState={this.state}/>:null
                            }
                            {/* 质押 */}
                            {
                                this.state.typeCode=='PLEDGE'?<PledgeEdit setFormVal={this.submitFormRef} onRef={(ref)=> {this.$PledgeEdit=ref}} fatherState={this.state}/>:null
                            }
                            {/* 保证 */}
                            {
                                this.state.typeCode=='WARRANT'?<WarrantEdit setFormVal={this.submitFormRef} onRef={(ref)=> {this.$WarrantEdit=ref}} fatherState={this.state}/>:null
                            }
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>取 消</Button>
                        
                        {
                            this.state.rowData.processTaskType!='START_NODE'?<Button className="defaultBtn" onClick={this.submitForm}>保 存</Button>:null
                        }
                        <Button className="goldBtn" onClick={this.submitToProcess}>提 交</Button>
                    </div>
                    {
                        this.state.rowData.processTaskType=='START_NODE'?
                        <>
                            <p className="fullScreenTitle">审批记录</p>
                            <WorkFlowRecord onRef={ref => this.$RecordBack=ref}/>
                        </>
                        :null
                    }
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==4?'':'none'}`}}>
                    <p className="fullScreenTitle">解除{this.state.rowData.typeStr}</p>
                    <Form ref={this.reliveFormRef} name="reliveForm" onFinish={this.submitRelive} className="common_formStyle accountForm" initialValues={{overTime:moment(moment().valueOf())}}>
                        <Row>
                            <Col span={12}>
                                <Form.Item label="项目名称：">
                                    <span style={{lineHeight:'40px'}}>{this.state.rowData.projectName}</span>
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item label="解除日期：" name="overTime" rules={[{ required: true, message: '不能为空' }]}>
                                    <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                                </Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="解除原因：" name="processRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入解除原因" maxLength={200} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>取 消</Button>
                        <Button className="goldBtn" onClick={this.submitRelive}>提 交</Button>
                    </div>
                    {
                        this.state.rowData.processTaskType=='START_NODE'?
                        <>
                            <p className="fullScreenTitle">审批记录</p>
                            <WorkFlowRecord onRef={ref => this.$RecordRelive=ref}/>
                        </>
                        :null
                    }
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
                        <Button className="defaultBtn"onClick={()=>{this.setState({isShow:1})}}>关 闭</Button>
                        <Button className="goldBtn" onClick={this.submitShut}>提 交</Button>
                    </div>
                </div>
			</div>
		)
    }
}
export default withRouter(WarrantMine)
