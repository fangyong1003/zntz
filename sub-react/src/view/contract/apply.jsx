import React, {Component} from 'react'
import {Row, Col,Tabs,Table,Card,message, Spin, Button, Modal, Form, Input,Select,Tag,Upload,DatePicker} from 'antd';
import { UploadOutlined,PlusOutlined} from '@ant-design/icons';
import * as API from '../../api/index'
import moment from 'moment';
import styles from '@assets/css/apply.module.scss';
import '@assets/css/crmVerify.scss'
import '@assets/css/crmapply.scss'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import ContractShow from '../../components/contract/contractShow.jsx'
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord.jsx'
import { withRouter } from 'react-router-dom'
import { filterQueryString, tableStyleFun,authUrl } from '@public/'
const { TabPane } = Tabs;

const { TextArea } = Input;
const { Option } = Select;
class ContractApply extends Component {
  formRef = React.createRef();
  formRef1 =React.createRef();
      state={
        visibles:false,
        rowData:{},
        list: [
          {
            title: '编号',
            dataIndex: 'contractNo',
            key: 'contractNo',
            width:150
          },
          {
            title: '项目范围',
            dataIndex: 'rangeName',
            key: 'rangeName',
            width:200,
          },
          {
            title: '对方单位',
            width:150,
            dataIndex: 'otherCustomer',
            key: 'otherCustomer',
          },
          {
            title: '合同类别',
            width:200,
            dataIndex: 'type',
            key: 'type',
            render:(text,record) =>(<div>{record.typeName}</div>)
          },
          {
            title: '金额（元）',
            width:150,
            dataIndex: 'amount',
            key: 'amount',
          },
          {
            title: '合同期限',
            width:150,
            render:(text,record) =>(<div>{record.termNum}{record.termUnitName}</div>)
          },
          {
            title: '状态',
            width:100,
            dataIndex: 'applyStatusName',
            key: 'applyStatusName',
            render:(text,record) =>(<div>{record.applyStatus=='1'?record.processTaskName:record.applyStatusName}</div>)
          },
          {
            title: '操作',
            key: 'action',
            width:120,
            fixed: 'right',
            render: (text, record) => {
              return (
                <Row>
                    {
                     ishasBtn(this.props.location.state,'编辑')?<Col> {(record.applyStatus=='0'&&record.type!='TRANSFER')?<a className="goldLink" onClick={()=>this.edit(record)}>编辑</a>:''}</Col>:''
                    }
                      {
                          (record.applyStatus=='0'&&record.processTaskType!='START_NODE')&&ishasBtn(this.props.location.state,'终止')?<Button type="link" className="goldLink" size="small" onClick={()=>this.shutDown(record)}>终止</Button>:null
                     }
                    {
                      ishasBtn(this.props.location.state,'查看')?<Col><a className="goldLink" onClick={()=>this.show(record)}>查看</a></Col>:''
                    }
                </Row>
              )
            },
          },
        ],
        list1: [
          {
            title: '编号',
            dataIndex: 'contractNo',
            key: 'contractNo',
            width:150
          },
          {
            title: '项目范围',
            dataIndex: 'rangeName',
            key: 'rangeName',
            width:200,
          },
          {
            title: '对方单位',
            width:150,
            dataIndex: 'otherCustomer',
            key: 'otherCustomer',
          },
          {
            title: '合同类别',
            width:200,
            dataIndex: 'type',
            key: 'type',
            render:(text,record) =>(<div>{record.typeName}</div>)
          },
          {
            title: '金额（元）',
            width:150,
            dataIndex: 'amount',
            key: 'amount',
          },
          {
            title: '合同期限',
            width:150,
            render:(text,record) =>(<div>{record.termNum}{record.termUnitName}</div>)
          },
          {
            title: '状态',
            width:100,
            dataIndex: 'applyStatusName',
            key: 'applyStatusName',
            render:(text,record,index)=>this.formatter(record)
          },
          {
            title: '操作',
            key: 'action',
            width:120,
            fixed: 'right',
            render: (text, record) => {
              return (
                <Row>
                    {
                      ishasBtn(this.props.location.state,'查看')?<Col><a className="goldLink" onClick={()=>this.show(record)}>查看</a></Col>:''
                    }
                    {
                      ishasBtn(this.props.location.state,'移交原件')?<Col>{(record.applyStatus=='3'&&record.operationTypeName=='移交')||(record.operationTypeName=='新增'&&record.applyStatusName=='通过')?<a className="goldLink" onClick={()=>this.tranfer(record)}>移交原件</a>:''}</Col>:''
                    }
                </Row>
              )
            },
          },
        ],
        title:'新增',
        searchName1:'',
        searchName:'',
        loading:false,
        loading1:false,
        confirmLoading:false,
        visible:false,
        data:[],
        data1:[],
        type:'',
        type1:'',
        range:'',
        range1:'',
        rangeOption:[],
        page:1,
        pageSize:10,
        total:1,
        page1:1,
        total1:1,
        processId:'',
        applyId:'',
        disableds:false,
        columns:{},
        workFlow:{},
        isShow:1,
        typeOption:[],
        flag:false,
        form:{
          id:'',
          title:'',
          processRemark:'',
          applyOperatorId:'',
          applyOperatorName:'',
          applyOperatorDeptId:'',
          applyOperatorDeptName:'',
          applyOperatorCompanyId:'',
          applyOperatorCompanyName:'',
          relatedType:'',
          relatedInfoId:'',
          relatedInfoName:'',
          range:'',
          type:'',
          amount:'',
          termNum:'',
          termUnit:'',
          signTime:'',
          contractFile:'',
          weCustomerNoList:[],
          otherCustomerNoList:[],
          relatedInfoNo:'',
          selt:'',
          selt1:''
        },
        relateOption:[],
        fileList:[],
        customList:[],
        customList1:[],
        selectList:[],
        selectList1:[],
        flag:false,
		termTagVal:'',
      }
  	componentWillMount(){
  		this.getList();
      // this.getList1();
      this.getType();//类型
      this.getRange();//范围
      this.getQuery();//关联信息
  	}
    componentDidMount(){
        if(this.getQueryStr()&&this.getQueryStr().visible=='show'){
            this.addNew();
            let tt = this.state.form;
            tt.relatedType =this.getQueryStr().relatedType;
            tt.relatedInfoId=this.getQueryStr().projectId;
            tt.relatedInfoNo=this.getQueryStr().projectNo;
            tt.relatedInfoName=this.getQueryStr().projectName;
            tt.amount=this.getQueryStr().amount;
            tt.termNum=this.getQueryStr().termNum;
            this.setState({
              projectList:[{'relatedInfoName':this.getQueryStr().projectName,'relatedInfoNo':this.getQueryStr().projectNo,'relatedInfoId':this.getQueryStr().projectId}],
              form:tt,
              flag:this.getQueryStr().relatedType!='none'
            })
            let today = new Date();
            let date = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
            this.formRef.current.setFieldsValue({
              relatedType:tt.relatedType,
              relatedInfoId:tt.relatedInfoId,
              relatedInfoNo:tt.relatedInfoNo,
              relatedInfoName:tt.relatedInfoName,
              amount:tt.amount,
              termNum:tt.termNum,
              title:'合同审批-'+JSON.parse(window.localStorage.getItem('user')).name+'-'+ (tt.relatedInfoName||'')+date
            })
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
    getType=()=>{
      API.GET('/znd/v1/contract/type').then((res)=>{
        console.log(res);
        if(res.code === '000000'){
          this.setState({
            typeOption:res.data
          })
        }else{
          message.error(res.msg);
        }
      })
    }
    callbacks=(key)=>{
      if(key==1){
        this.getList();
      }else{
        this.getList1();
      }
    }

    formatter = record =>{
      if(record.operationTypeName=='移交'){
        if(record.applyStatus=='1'){
          //审批中
          return '移交审批中'
        }else if(record.applyStatus=='2'){
          return '已移交'
        }else if(record.applyStatus=='3'){
          return '通过'
        }
      }else{
        return record.applyStatusName
      }

  }
    
  fileChange =(info) =>{
    console.log(info);
    if (info.file.status === 'done'&&info.file.response.code=='000000') {
      message.success(`${info.file.name}上传成功`);
    } else if (info.file.status === 'error') {
      message.error(`${info.file.name} 上传失败`);
    }else if(info.file.status === "removed"){
      message.warning(`${info.file.name}已删除`);
    }else if(info.file.status === 'done'&&info.file.response.code!='000000'){
      message.warning(`${info.file.response.msg}`);
    }
    this.setState({
      fileList:info.fileList
    })
  }




    getRange=()=>{
      API.GET('/znd/v1/contract/projectRangeType').then((res)=>{
        console.log(res);
        if(res.code === '000000'){
          let tt =[];
          for (var key in res.data) {
              tt.push({'key':key,'value': res.data[key]});
          }
          // tt.push({'key':'','value': '全部'})
          this.setState({
            rangeOption:tt
          })
        }else{
          message.error(res.msg);
        }
      })
    }

    getQuery=()=>{
      API.GET('/znd/v1/contract/relatedType').then((res)=>{
        console.log(res);
        if(res.code === '000000'){
          let tt =[];
          for (var key in res.data) {
              tt.push({'key':key,'value': res.data[key]});
          }
          this.setState({
            relateOption:tt
          })
        }else{
          message.error(res.msg);
        }
      })
    }

	getList = async(obj) => {
    this.setState({
      loading:true,
    })
    API.POST('/znd/v1/contract/apply/mine/running',{key:this.state.searchName,enablePaging:true,type:this.state.type,range:this.state.range,pageNum:obj?obj:this.state.page,pageSize:this.state.pageSize}).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        this.setState({
          data:res.data.list||[],
          loading:false,
          total:res.data.total
        })
      }else{
        this.setState({ 
          loading:false,
        })
        message.error(res.msg);
      }
    })
	}

  getList1 = async(obj) => {
    this.setState({
      loading1:true,
    })
    API.POST('/znd/v1/contract/apply/mine/completed',{searchName:this.state.searchName1,enablePaging:true,type:this.state.type1,range:this.state.range1,pageNum:obj?obj:this.state.page1,pageSize:this.state.pageSize}).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        this.setState({
          data1:res.data.list||[],
          loading1:false,
          total1:res.data.total
        })
      }else{
        message.error(res.msg);
        this.setState({
          loading1:false,
        })
      }
    })
  }

  show=(obj)=>{
    this.setState({
      isShow:2,
      title:'查看',
      columns:{},
      processId:obj.processId
    })
    console.log(0);
    this.$WorkFlowRd2.getList(obj.processId);
    this.getDetail(obj.contractNo);
  }

  tranfer=(obj)=>{
    this.formRef1.current.resetFields();
    //移交原件
    this.setState({
      isShow:3,
      title:'移交原件',
      applyId:obj.id
    })
  }


  getDetail= async(applyId)=>{
    API.GET('/znd/v1/contract/apply/detail',{contractNo:applyId}).then((res)=>{
      if(res.code === '000000'){
        let datas =res.data;
        this.setState({
          columns:datas
        })
    }else{
        message.error(res.msg);
    }
})
}


  pageChange =  (pagination, filters, sorter) =>{
    this.setState({
      page:pagination
    });
    setTimeout(()=>{
            this.getList();
        },0);
  }

  pageChange1 =  (pagination, filters, sorter) =>{
    this.setState({
      page1:pagination
    });
    setTimeout(()=>{
            this.getList1();
        },0);
  }
  handleCancel =()=>{
    this.setState({
      visible:false
    })
  }

  handleChange =(e,value)=>{
    this.setState({
      searchName:e.target.value
    })
  }

  handleChange1 =(e,value)=>{
    this.setState({
      searchName1:e.target.value
    })
  }

  handleselect =(e)=>{
    console.log(e);
    this.setState({
      type:e
    })
  }
  handleselect1 =(e)=>{
    this.setState({
      type1:e
    })
  }

  handleselectr =(e)=>{
    console.log(e);
    this.setState({
      range:e
    })
  }
  handleselect1r =(e)=>{
    this.setState({
      range1:e
    })
  }

  changeRelation=(e)=>{
    if(e=='none'){
      this.setState({
        flag:false
      })
      let today = new Date();
            let date = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
            this.formRef.current.setFieldsValue({
              title:'合同审批-'+JSON.parse(window.localStorage.getItem('user')).name+'-'+date
            })
    }else{
      this.setState({
        flag:true
      })
    }
  }

  resets =()=>{
    this.setState({
      type:'',
      searchName:'',
      range:''
    })
    setTimeout(()=>{
            this.getList();
        },0);
  }

  resets1 =()=>{
    this.setState({
      type1:'',
      searchName1:'',
      range1:''
    })
    setTimeout(()=>{
            this.getList1();
        },0);
  }



  hdCancel =()=>{
    if(this.getQueryStr()){
        if(this.getQueryStr().type==2){
            authUrl('/backlog/createworkflow',this.props)
        }else{
            authUrl('/project/apply',this.props)
        }
    }else{
      this.setState({
         isShow:1
      })
    }
  }


  resets2 =()=>{
    let ss ={
      id:'',
      title:'',
      processRemark:'',
      applyOperatorId:'',
      applyOperatorName:'',
      applyOperatorDeptId:'',
      applyOperatorDeptName:'',
      applyOperatorCompanyId:'',
      applyOperatorCompanyName:'',
      relatedType:'',
      relatedInfoId:'',
      relatedInfoName:'',
      range:'',
      type:'',
      amount:'',
      termNum:'',
      termUnit:'',
      signTime:'',
      contractFile:'',
      weCustomerNoList:[],
      otherCustomerNoList:[],
      relatedInfoNo:'',
      selt:'',
      selt1:''
    };
    this.setState({
      selectList1:[],
      selectList:[],
      fileList:[],
      projectList:[],
      form:ss
    })
  }

  isHaveTermTag = val => {
	  this.setState({termTagVal:val})
  }
  //新增
  addNew=()=>{
    this.setState({
	  termTagVal:'',
      isShow:4,
      title:'合同评审单'
    })
    this.resets2();
    this.formRef.current.resetFields();
  }

  edit=(obj)=>{
    this.formRef.current.resetFields();
    this.resets2();
    API.GET('/znd/v1/contract/apply/detail',{contractNo:obj.contractNo}).then((res)=>{
          if(res.code === '000000'){
           let forms =  Object.assign(this.state.form,res.data)
           let fileNewArr = [];
           if(forms.contractFile){
            (forms.contractFile.split(',')||[]).forEach(element=>{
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

          for(var i in forms.otherCustomerList){
            forms.otherCustomerList[i].name = forms.otherCustomerList[i].customerName;
          }

          
          for(var i in forms.weCustomerList){
            forms.weCustomerList[i].name = forms.weCustomerList[i].customerName;
          }


          this.setState({
			    termTagVal:forms.termTag,
            form:forms,
            fileList:fileNewArr,
            selectList1:forms.otherCustomerList||[],
            selectList:forms.weCustomerList||[],
            flag:forms.relatedType!='none',
            projectList:[{'relatedInfoName':forms.relatedInfoName,'relatedInfoNo':forms.relatedInfoNo,'relatedInfoId':forms.relatedInfoId}]
          })
           this.formRef.current.setFieldsValue({
            amount:forms.amount,
            termNum:forms.termNum,
            signTime:forms.signTime==''?'':moment(forms.signTime),
            processRemark:forms.processRemark,
            title:forms.title,
            range:forms.range,
            type:forms.type,
            id:forms.id,
            termTag:forms.termTag,
            termObj:{
              termNum:forms.termNum,
              termUnit:forms.termUnit,
            },
		      	noTermRemark:forms.noTermRemark,
            relatedType:forms.relatedType,
            contractFile:forms.contractFile,
            relatedInfoId:forms.relatedInfoId,
            relatedInfoNo:forms.relatedInfoNo,
            relatedInfoName:forms.relatedInfoName
          })

        }else{
            message.error(res.msg);
        }
    })
    this.setState({
      isShow:4,
      title:'合同评审单'
    })
  }

  onFinish = async () => {
    const fieldsValue =  await this.formRef.current.getFieldValue();
    let my =[];
    let dui =[];
    if(!fieldsValue.type){
      message.error('请选择合同类型');
      return false
    }
    for(var i in this.state.selectList){
      my.push(this.state.selectList[i].customerNo)
    }
    
    for(var i in this.state.selectList1){
      dui.push(this.state.selectList1[i].customerNo)
    }

    let params ={
      ...this.formRef.current.getFieldsValue(),
      applyOperatorName:JSON.parse(window.localStorage.getItem('user')).name,
      applyOperatorDeptId:JSON.parse(window.localStorage.getItem('user')).deptId,
      applyOperatorDeptName:JSON.parse(window.localStorage.getItem('user')).deptName,
      applyOperatorCompanyId:JSON.parse(window.localStorage.getItem('user')).companyId,
      applyOperatorCompanyName:JSON.parse(window.localStorage.getItem('user')).companyName,
      weCustomerNoList:my,
      otherCustomerNoList:dui,
      relatedInfoId:this.state.form.relatedInfoId,
      relatedInfoNo:this.state.form.relatedInfoNo,
	  termNum:fieldsValue.termObj?fieldsValue.termObj.termNum:'',
	  termUnit:fieldsValue.termObj?fieldsValue.termObj.termUnit:'',
    }
    delete params.termObj;
    let contractFile =[]
    if(this.state.fileList){
      for(var i in this.state.fileList){
        contractFile.push(this.state.fileList[i].response.data.url);
      }
      params.contractFile = contractFile.join(',');
    }
    API.POST('/znd/v1/contract/apply/save',params).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        message.success('操作成功！');
          this.setState({
            isShow:1
          })
          this.getList(1);
          if(this.getQueryStr()){
              if(this.getQueryStr().type==2){
                  authUrl('/backlog/createworkflow',this.props)
              }else{
                  authUrl('/project/apply',this.props)
              }
          }
      }else{
        message.error(res.msg);
      }
    })
  }


  onFinishs= async () => {
    const fieldsValue =  await this.formRef.current.validateFields();
 
    let my =[];
    let dui =[];

    for(var i in this.state.selectList){
      my.push(this.state.selectList[i].customerNo)
    }
    
    for(var i in this.state.selectList1){
      dui.push(this.state.selectList1[i].customerNo)
    }
    let params ={
      ...this.formRef.current.getFieldsValue(),
      applyOperatorName:JSON.parse(window.localStorage.getItem('user')).name,
      applyOperatorDeptId:JSON.parse(window.localStorage.getItem('user')).deptId,
      applyOperatorDeptName:JSON.parse(window.localStorage.getItem('user')).deptName,
      applyOperatorCompanyId:JSON.parse(window.localStorage.getItem('user')).companyId,
      applyOperatorCompanyName:JSON.parse(window.localStorage.getItem('user')).companyName,
      weCustomerNoList:my,
      otherCustomerNoList:dui,
      relatedInfoId:this.state.form.relatedInfoId,
      relatedInfoNo:this.state.form.relatedInfoNo,
	  termNum:fieldsValue.termObj?fieldsValue.termObj.termNum:'',
	  termUnit:fieldsValue.termObj?fieldsValue.termObj.termUnit:'',
    }
    delete params.termObj;
    let contractFile =[]
    if(this.state.fileList){
      for(var i in this.state.fileList){
        contractFile.push(this.state.fileList[i].response.data.url);
      }
      params.contractFile = contractFile.join(',');
    }
    API.POST('/znd/v1/contract/apply/submit',params).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
          message.success('操作成功！');
          this.setState({
            isShow:1
          })
          this.getList(1);
          if(this.getQueryStr()){
              if(this.getQueryStr().type==2){
                  authUrl('/backlog/createworkflow',this.props)
              }else{
                  authUrl('/project/apply',this.props)
              }
          }
      }else{
        message.error(res.msg);
      }
    })
  }

  onFinish1=()=>{
    const fieldsValue =  this.formRef1.current.validateFields();
    let params ={
       ...this.formRef1.current.getFieldsValue(),
        applyId:this.state.applyId
     }
     API.POST('/znd/v1/contract/original/transfer/submit',params).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
          message.success(res.msg);
          this.setState({
            isShow:1
          })
          this.getList(1);
      }else{
        message.error(res.msg);
      }
    })
  }

  handleSearchPro = value=> {
    const tt =this.formRef.current.getFieldsValue().relatedType;
    if(tt==''||tt==null){
      message.error('请选择关联信息');
    }else{
      if (value) {
        API.POST('/znd/v1/contract/apply/queryelatedInfo',{pageNum:1,pageSize:10,enablePaging:false,key:value,relatedType:tt}).then((res)=>{
          if(res.code === '000000'){
            let item = res.data.list;
            this.setState({
              projectList:item
            })
          }else{
            message.error(res.msg);
          }
        })
      } else {
        this.setState({ projectList: [] });
      }
    }
  };

  handleSearchCust = (value,type)=> {
    if(type=='INTERNAL'){
      //内部客户只能选择内部
      if (value) {
        API.POST('/znd/v1/customer/list',{pageNum:1,pageSize:10,searchName:value,nature:type}).then((res)=>{
          if(res.code === '000000'){
            let item = res.data.listSearchDTOList;
            this.setState({
              customList:item
            })
          }else{
            message.error(res.msg);
          }
        })
      } else {
        this.setState({ customList: [] });
      }
    }else{
            //外部客户显示全部
            if (value) {
              API.POST('/znd/v1/customer/list',{pageNum:1,pageSize:10,searchName:value,nature:null}).then((res)=>{
                if(res.code === '000000'){
                  let item = res.data.listSearchDTOList;
                  this.setState({
                    customList1:item
                  })
                }else{
                  message.error(res.msg);
                }
              })
            } else {
              this.setState({ customList1: [] });
            }
    }
  };


  handleProject =(value) =>{
    for(var i in this.state.projectList){
      if(value ==this.state.projectList[i].relatedInfoId){
        let pp =  this.state.form;
        pp.relatedInfoId = value;
        pp.relatedInfoName = this.state.projectList[i].relatedInfoName;
        pp.amount =  this.state.projectList[i].amount;//金额
        pp.termNum =  this.state.projectList[i].termNum;//期限
        pp.relatedInfoNo =  this.state.projectList[i].relatedInfoNo;//关联信息编号
        this.setState({
          form:pp
        })
        let today = new Date();
        let date = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
        this.formRef.current.setFieldsValue({
          amount:this.state.projectList[i].amount,
          termNum:this.state.projectList[i].termNum,
          title:this.state.projectList[i].relatedInfoName+'-'+date
        })
      }
    }
  }


  handleCust =(value) =>{
    for(var i in this.state.customList){
      if(value ==this.state.customList[i].customerNo){
          let pp = this.state.selectList;  
          pp.push({'customerNo':this.state.customList[i].customerNo,'name':this.state.customList[i].name})
          this.setState({
            selectList:pp
          })
      }
    }
  }

  handleClose=(i)=>{
    let pp = this.state.selectList;  
    pp.splice(i,1);
    this.setState({
      selectList:pp
    })

    if(i==0){
      let tt =this.state.form
      tt.selt ='';
      this.setState({
        form:tt
      })
    }
  }

  handleCust1 =(value) =>{
    for(var i in this.state.customList1){
      if(value ==this.state.customList1[i].customerNo){
          let pps = this.state.selectList1;  
          pps.push({'customerNo':this.state.customList1[i].customerNo,'name':this.state.customList1[i].name})
          this.setState({
            selectList1:pps
          })
      }
    }
  }

  handleClose1=(i)=>{
    let pp = this.state.selectList1;  
    pp.splice(i,1);
    this.setState({
      selectList1:pp
    })
    if(i==0){
      let tt =this.state.form
      tt.selt1 ='';
      this.setState({
        form:tt
      })
    }
    console.log(this.state.selectList1)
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
  API.GET(`/${API.ApiPath}/contract/apply/stop`,{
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
    const paginationProps = {
         showSizeChanger: false,//设置每页显示数据条数
         showQuickJumper: false,
         showTotal: () => `共${this.state.total}条`,
         pageSize: this.state.pageSize,
         total: this.state.total,  //数据的总的条数
         onChange: (current) => this.pageChange(current), //点击当前页码
     }
     const paginationProps1 = {
          showSizeChanger: false,//设置每页显示数据条数
          showQuickJumper: false,
          showTotal: () => `共${this.state.total1}条`,
          pageSize: this.state.pageSize,
          total: this.state.total1,  //数据的总的条数
          onChange: (current) => this.pageChange1(current), //点击当前页码
      }

      const handlePreview = async file => {
        window.open(file.response.data.url)
    };

      const types=[];
      if(this.state.typeOption.length>0){
        this.state.typeOption.map((d,j) =>{
          if(d.subType.length>0){
            types.push(
                  <Select.OptGroup key={j} label={d.name}>
                    {
                        d.subType.map((secondItem,y) =>(
                            <Select.Option key={`${j}${secondItem.code}`} value={secondItem.code}>{secondItem.name}</Select.Option>
                          )
                        )
                    }
                </Select.OptGroup>
              )
          }else{
            types.push(
                <Select.Option key={j} value={d.code}>{d.name}</Select.Option>
            )
          }
        })
      }


      const ranges=[];
      if( this.state.rangeOption.length>0){
        this.state.rangeOption.map((items,j) =>ranges.push(
          <Select.Option key={j} value={items.key}>{items.value}</Select.Option>
        ))
      }


      const relation=[];
      if( this.state.relateOption.length>0){
        this.state.relateOption.map((items,j) =>relation.push(
          <Select.Option key={j} value={items.key}>{items.value}</Select.Option>
        ))
      }


      let Project =[];
      if(this.state.projectList){
        this.state.projectList.map((d,i) => Project.push(
          <Select.Option key={d.relatedInfoId}>{d.relatedInfoName}</Select.Option>
        ));
      }


      
      let Custom =[];
      if(this.state.customList){
        this.state.customList.map((d,i) => Custom.push(
          <Select.Option key={d.customerNo}>{d.name}</Select.Option>
        ));
      }

      let Custom1 =[];
      if(this.state.customList1){
        this.state.customList1.map((d,i) => Custom1.push(
          <Select.Option key={d.customerNo}>{d.name}</Select.Option>
        ));
      }

      let selt=[]
      if(this.state.selectList){
        this.state.selectList.map((d,i) => selt.push(
          <Tag closable   onClose={() => this.handleClose(i)}>{d.name}</Tag>
        ));
      }
      

      let selt1=[]
      if(this.state.selectList1){
        this.state.selectList1.map((d,i) => selt1.push(
          <Tag closable onClose={() => this.handleClose1(i)}>{d.name}</Tag>
        ));
      }

      let pps =[]
      if(this.state.flag){
        pps.push( <Form.Item  label="项目名称"   className="labelWidth" name="relatedInfoName" rules={[{required: true,message: '请选择项目名称',},]}>
                      <Select
                        showSearch
                        value={this.state.form.relatedInfoId}
                        defaultActiveFirstOption={false}
                        showArrow={false}
                        filterOption={false}
                        // className={styles.selrt}
                        onSearch={this.handleSearchPro}
                        onChange={(...arg) =>this.handleProject(...arg)}
                        >
                        {Project}
                    </Select>
        </Form.Item>);
      }else{
        pps.push( 
          <div  className="labelWidth" ></div>
        )
      }

      let today = new Date();
      let date = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
      const qq =[]
      qq.push(
        <Row >
         <div className="FromRow">
                <Form.Item  label="id"  name="id"  style={{display:'none'}}><Input /></Form.Item>
                <Form.Item  label="标题"className="labelWidth"   name="title">
                  <Input  placeholder="合同审批-发起人/项目名称-发起日年月日"  />
                </Form.Item>
                <Form.Item  label="发起人"   className="labelWidth" >
                <div className="contents">{JSON.parse(window.localStorage.getItem('user')).name}</div>
                </Form.Item>
                <Form.Item  label="发起部门"className="labelWidth"   >
                    <div className="contents">{JSON.parse(window.localStorage.getItem('user')).deptName}</div>
                </Form.Item>
           </div>  
           <div className="FromRow">   
                <Form.Item  label="发起单位"   className="labelWidth" >
                   <div className="contents">{JSON.parse(window.localStorage.getItem('user')).companyName}</div>
                </Form.Item>
                <Form.Item  label="关联信息"className="labelWidth"  name="relatedType" rules={[{required: true,message: '请选择关联信息',},]}>
                  <Select onChange={this.changeRelation} >
                          {relation}
                  </Select>
                </Form.Item>
                {pps}
             </div>   
             <div className="FromRow">
                <Form.Item  label="项目范围"className="labelWidth" name="range"  rules={[{required: true,message: '请选择项目范围',},]}>
                     <Select >
                        {ranges}
                  </Select>
                </Form.Item>
                <Form.Item  label="合同类别"   className="labelWidth" name="type"  rules={[{required: true,message: '请选择合同类别',},]}>
                   <Select >
                        {types}
                  </Select>           
                </Form.Item>
                <div  className="labelWidth" ></div>
             </div>
            <div className="ppt">
                <Form.Item  label="我方单位"className="labelWidth"  >
                  <Select
                          showSearch
                          defaultActiveFirstOption={false}
                          showArrow={false}
                          value={this.state.form.selt}
                          filterOption={false}
                          style={{marginTop:'3px'}}
                          // className={styles.selrt}
                          onSearch={(...arg) => this.handleSearchCust(...arg,'INTERNAL')}
                          onChange={(...arg) =>this.handleCust(...arg)}
                          >
                          {Custom}
                      </Select>
                      <div className="tip"> 未搜索到我方单位请联系企管法务部新增</div>
                </Form.Item>
                <div className={`tagbox ${selt!=''?styles.is_show:styles.is_hide}`}><span style={{color:'#BA9152'}}>已选中：</span> {selt}</div>
            </div>
            <div className="ppt">
                <Form.Item  label="对方单位"className="labelWidth"  >
                <Select
                        showSearch
                        defaultActiveFirstOption={false}
                        showArrow={false}
                        value={this.state.form.selt1}
                        filterOption={false}
                        style={{marginTop:'3px'}}
                        // className={styles.selrt}
                        onSearch={(...arg) => this.handleSearchCust(...arg,)}
                        onChange={(...arg) =>this.handleCust1(...arg)}
                        >
                        {Custom1}
                    </Select>
                  <div className="tip"> 未搜索到单位名称，请前往客户管理新增（若为我方单位，请联系企管法务部新增）</div>
                </Form.Item>
                <div className={`tagbox ${selt1!=''?styles.is_show:styles.is_hide}`}><span style={{color:'#BA9152'}}>已选中：</span> {selt1}</div>
            </div>
            <div className="FromRow">
                <Form.Item  label="金额" className="labelWidth"  name="amount"  rules={[{required: true,message: '请输入金额',},]}>
                   <Input  addonAfter="元"/> 
                </Form.Item>
                <Form.Item  label="是否有合同期限" className="labelWidth"  name="termTag"  rules={[{required: true,message: '请选择是否有合同期限',},]}>
					<Select onChange={this.isHaveTermTag}>
						<Option value="1">是</Option>
						<Option value="0">否</Option>
					</Select>
                </Form.Item>
				{
					this.state.termTagVal==1?
					<Form.Item  label="合同期限"   className="labelWidth unitFormItem" name="termObj"  rules={[{required: true,message: '请输入合同期限',},]} >
						<Input.Group style={{marginTop:24}}>
							<Form.Item name={['termObj','termNum']} rules={[{ required: true, message: '合同期限不能为空' }]}>
								<Input placeholder="请输入"/>
							</Form.Item>
							<Form.Item name={['termObj','termUnit']} rules={[{ required: true, message: '合同期限单位不能为空' }]}>
								<Select>
									<Option value="MONTH">月</Option>
									<Option value="QUARTER">季</Option>
									<Option value="YEAR">年</Option>
								</Select>
							</Form.Item>
						</Input.Group>
					</Form.Item>:
					<Form.Item  label="合同期限" className="labelWidth"  name="noTermRemark">
						<Input placeholder="请输入"/> 
					</Form.Item>
				}
          </div>
          <div className="FromRow">
                <Form.Item  label="合同预签订日期"className="labelWidth"  name="signTime"  rules={[{required: true,message: '请输入合同预签订日期',},]}>
                     <DatePicker placeholder="签订日期" />
                </Form.Item>
           </div>
             <div className="ppt"> 
                <Form.Item  label="合同附件"   className="labelWidth" name="contractFile"  rules={[{required: true,message: '请上传合同附件',},]}>
                     <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList}  onChange={this.fileChange} onPreview={handlePreview} multiple listType="picture-card">
                       {this.state.fileList.length >= 10 ? null : <PlusOutlined/>}
                    </Upload>
                </Form.Item>
             </div>   
            <div className="ppt">
                <Form.Item  label="申请说明"   name="processRemark" rules={[{required: true,message: '请输入申请说明',},]}>
                    <TextArea autoSize={{ minRows: 5, maxRows: 10 }} className='remarks' placeholder="请输入申请说明"   style={{width:'100%',borderRadius:'4px'}} maxLength={500} showCount   rules={[{required: true,message: '请输入申请说明',},]}/>
                </Form.Item>
            </div>
        </Row>
      )



		return (
			<div className={`${styles.applyList}`}>
        <div  className={`${styles.card_container} ${this.state.isShow==1?styles.is_show:styles.is_hide}`}>
          <Tabs defaultActiveKey="0"  className="common_tab_card" onChange={this.callbacks}>
           <TabPane tab="待审批" key="1">

             <Card bordered={false} hoverable={false} className="common_cardStyle noHover">
             <Form layout="inline" className={styles.filterForm}>
                 <Col>
                     <Form.Item   >
                         <Input placeholder="请输入编号/对方单位查询" value={this.state.searchName} onChange={this.handleChange}  />
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="项目范围" >
                         <Select  value={this.state.range} style={{width:'150px'}} onChange={this.handleselectr} placeholder="请选择">
                            {ranges}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="合同类别" >
                         <Select  value={this.state.type} style={{width:'250px'}} onChange={this.handleselect} placeholder="请选择">
                            {types}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Button  className={`goldBtn`} onClick={() =>this.getList(1)}>查询</Button>
                     <Button  className={`defaultBtn`} onClick={() =>this.resets()}>重置</Button>
                 </Col>
                 <Col style={{marginLeft:'auto'}}>
                     <Button  className={`goldBorderBtn`} onClick={() =>this.addNew()}>新增</Button>
                 </Col>
             </Form>
           </Card>
              <Row className="DeptList" style={{margin:'0 20px 20px'}}>
     						<Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
                   <Table  rowKey={e => e.id}  scroll={{ x: 1500,}}  columns={this.state.list} dataSource={this.state.data}  pagination={paginationProps}/>
     						</Spin>
     				</Row>
           </TabPane>
           <TabPane tab="已审批" key="2">
             <Card bordered={false} hoverable={false} className="common_cardStyle noHover">
             <Form layout="inline"  className={styles.filterForm}>
                 <Col>
                     <Form.Item >
                         <Input placeholder="请输入客户名称/证件号查询" value={this.state.searchName1} onChange={this.handleChange1}   />
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="项目范围" >
                         <Select  value={this.state.range1} style={{width:'150px'}} onChange={this.handleselect1r} >
                            {ranges}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="合同类别" >
                         <Select  value={this.state.tyep1} style={{width:'250px'}} onChange={this.handleselect1} >
                            {types}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Button  className={`goldBtn`} onClick={() =>this.getList1(1)}>查询</Button>
                     <Button  className={`defaultBtn` } onClick={() =>this.resets1()}>重置</Button>
                 </Col>
             </Form>
           </Card>
             <Row className="DeptList" style={{margin:'0 20px 20px'}}>
                <Spin  spinning={this.state.loading1} size="large" tip="努力加载中...">
                   <Table className="common_table" rowKey={e => e.id} rowClassName={(record, index) => tableStyleFun(index)} scroll={{ x: 1500,}}  columns={this.state.list1} dataSource={this.state.data1}   pagination={paginationProps1}/>
                </Spin>
            </Row>
           </TabPane>
         </Tabs>
       </div>

       <div className={`${styles.addOredit} ${this.state.isShow==2?styles.is_show:styles.is_hide}`}>
         <div className={styles.titles}>{this.state.title}</div>
          <ContractShow key={123123}  column={this.state.columns}/>
          <div className={styles.titles} style={{marginTop:20}}>审批记录</div>
          <Col span={24} ><WorkFlowRd onRef={ref => this.$WorkFlowRd2=ref}/></Col>
         <Col style={{textAlign:'center',margin:'40px'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>关闭</Button></Col>
       </div>


       <div className={`${styles.addOredit} ${this.state.isShow==3?styles.is_show:styles.is_hide} rootBox common_cardsStyleForApply`}>
         <div className={styles.titles}>{this.state.title}</div>
         <Form   ref={this.formRef1} className="common_formStyle1 accountForm boxs" onFinish={this.onFinish1} >
         <Row ><div className="bbt">
                <Form.Item  label="合同签订日期"className="labelWidth" name="signTime"  rules={[{required: true,message: '请选择合同签订日期',},]}>
                     <DatePicker placeholder="签订日期" format="YYYY-MM-DD"/>
                </Form.Item>
                <Form.Item  label="移交原件时间"   className="labelWidth" name="transferTime"  rules={[{required: true,message: '请选择移交原件时间',},]}>
                    <DatePicker placeholder="签订日期" format="YYYY-MM-DD"/>     
                </Form.Item>
            </div>
            </Row>
              <Col span={24} className={styles.btns} >
                    <Button className="defaultBtn" onClick={()=>{this.setState({isShow:1})}}>取消</Button>
                    <Button className="goldBtn" onClick={this.onFinish1}>确定</Button>
              </Col>  
          </Form>
       </div>



      <div  className={`${styles.addOredit} ${this.state.isShow==4?styles.is_show:styles.is_hide} common_cardsStyleForApply` }>
        <div className={styles.titles}>{this.state.title}</div>
        <Form   ref={this.formRef} className="common_formStyle1 accountForm" onFinish={this.onFinish} initialValues={{title: `合同审批-${JSON.parse(window.localStorage.getItem('user')).name}-${date}`}} >
        {qq}
          <Col span={24} className={styles.btns} >
                      <Button className="defaultBtn" onClick={this.hdCancel}>取消</Button>
                      <Button className="goldBtn" onClick={this.onFinish}>保存</Button>
                      <Button className="goldBtn" onClick={this.onFinishs}>提交</Button>
          </Col>  
        </Form>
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

export default withRouter(ContractApply)
