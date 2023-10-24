  import React, {Component} from 'react'
import {Row, Col,Tabs,Table,Card,message, Spin, Button, Modal, Form, Input,Select,DatePicker,Upload,Tag} from 'antd';
import { PlusOutlined} from '@ant-design/icons';
import moment from 'moment';
import * as API from '../../api/index'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
import '@assets/css/crmVerify.scss'
import ContractShowcheck from '@/components/contract/contractShowcheck.jsx'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { withRouter } from 'react-router-dom'
import {tableStyleFun,filterQueryString } from '@public/'
const { TabPane } = Tabs;
const { TextArea } = Input;
const { Option } = Select;
class TransferCrmVerify extends Component {
  formRef = React.createRef();
  formRef1 = React.createRef();
      state={
        visibles:false, 
        list: [
          {
            title: '标题',
            dataIndex: 'contractProcessName',
            key: 'contractProcessName',
            width:190
          },
          {
            title: '合同类别',
            dataIndex: 'typeName',
            key: 'typeName',
            width:200,
          },
          {
            title: '我方单位',
            width:150,
            dataIndex: 'weCustomer',
            key: 'weCustomer',
          },
          {
            title: '对方单位',
            width:150,
            dataIndex: 'otherCustomer',
            key: 'otherCustomer',
          },
          {
            title: '合同期限',
            width:150,
            dataIndex: 'termNum',
            key: 'termNum',
            render:(text,record) =>(<div>{record.termNum}{record.termUnitName}</div>)
          },
          {
            title: '合同金额（元）',
            width:150,
            dataIndex: 'amount',
            key: 'amount',
            render:(text,record) =>(<div>{record.amount}元</div>)
          },
          {
            title: '合同履行情况',
            width:150,
            dataIndex: 'statusName',
            key: 'statusName',
          },
          {
            title: '签订时间',
            width:150,
            dataIndex: 'signTime',
            key: 'signTime',
          },
          {
            title: '添加时间',
            width:150,
            dataIndex: 'createTime',
            key: 'createTime',
          },
          {
            title: '操作',
            key: 'action',
            width:150,
            fixed: 'right',
            render: (text, record) => {
              return (
                <Row>
                    {
                      <Col> <a className="goldLink" onClick={()=>this.edit(record)}>编辑</a></Col>
                    }
                    {
                      <Col><a className="goldLink" onClick={()=>this.show(record)}>查看</a></Col>
                    }
                    {
                     <Col><a className="goldLink" onClick={()=>this.awaits(record)}>提醒</a></Col>
                    }
                </Row>
              )
            },
          },
        ],
        list1: [
          {
            title: '标题',
            dataIndex: 'contractProcessName',
            key: 'contractProcessName',
            width:190
          },
          {
            title: '合同类别',
            dataIndex: 'typeName',
            key: 'typeName',
            width:200,
          },
          {
            title: '我方单位',
            width:150,
            dataIndex: 'weCustomer',
            key: 'weCustomer',
          },
          {
            title: '对方单位',
            width:150,
            dataIndex: 'otherCustomer',
            key: 'otherCustomer',
          },
          {
            title: '合同期限',
            width:150,
            dataIndex: 'termNum',
            key: 'termNum',
            render:(text,record) =>(<div>{record.termNum}{record.termUnitName}</div>)
          },
          {
            title: '合同金额（元）',
            width:150,
            dataIndex: 'amount',
            key: 'amount',
            render:(text,record) =>(<div>{record.amount}元</div>)
          },
          {
            title: '合同履行情况',
            width:150,
            dataIndex: 'statusName',
            key: 'statusName',
          },
          {
            title: '签订日期',
            width:150,
            dataIndex: 'signTime',
            key: 'signTime',
          },
          {
            title: '添加时间',
            width:150,
            dataIndex: 'createTime',
            key: 'createTime',
          },
          {
            title: '操作',
            key: 'action',
            width:120,
              fixed: 'right',
            render: (text, record) => {
              return (
                <>
                      {
                        ishasBtn(this.props.location.state,'查看')?<Col><a className="goldLink" onClick={()=>this.show(record)}>查看</a></Col>:''
                      }
                </>
              )
            },
          },
        ],
        contractNo:'',
        title:'新增',
        searchName1:'',
        searchName:'',
        loading:false,
        loading1:false,
        confirmLoading:false,
        visible:false,
        data:[],
        data1:[],
        status:'',
        status1:'',
        startTime:'',
        stopTime:'',
        startTime1:'',
        stopTime1:'',
        page:1,
        pageSize:10,
        total:1,
        page1:1,
        total1:1,
        processId:'',
        disableds:false,
        columns:{},
        workFlow:{},
        isShow:1,
        isModalVisible:false,
        typeOption:[],
        flag:false,
        rangeOption:[],
        fileList:[],
        forms:{
          id:'',
          contractNo:'',
          contractTitle:'',
          status:'',
          amount:'',
          type:'',
          termNum:'',
          contractFile:'',
          weCustomerNoList:[],
          otherCustomerNoList:[],
          contractContent:'',
          creditMethod:'',
          remark:'',
          termUnit:'MONTH',
          selt:'',
          selt1:''
        },
        nameList:[],
        selectList:[],
        selectList1:[],
        customList:[],
        customList1:[],
        typeOption:[],
        remindList:[],
        remindOption:[],
		termTagVal:'',
      }
  	componentWillMount(){
  		this.getList();
      // this.getList1();
      this.getType();//类型
      this.remind();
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

    remind=()=>{
      API.GET('/znd/v1/contract/book/remindType').then((res)=>{
        console.log(res);
        if(res.code === '000000'){

          let tt =[];
          for (var key in res.data) {
              tt.push({'key':key,'value': res.data[key]});
          }
          // tt.push({'key':'','value': '全部'})
          this.setState({
            remindOption:tt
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
    API.POST('/znd/v1/contract/book/running',{key:this.state.searchName,enablePaging:true,status:this.state.status,pageNum:obj?obj:this.state.page,pageSize:this.state.pageSize,startTime:this.state.startTime,stopTime:this.state.stopTime}).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        this.setState({
          loading:false,
          total:res.data.total,
          data:res.data.list||[],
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
    API.POST('/znd/v1/contract/book/completed',{key:this.state.searchName1,enablePaging:true,status:'2',pageNum:obj?obj:this.state.page1,pageSize:this.state.pageSize,startTime:this.state.startTime1,stopTime:this.state.stopTime1}).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        this.setState({
          loading1:false,
          total1:res.data.total,
          data1:res.data.list||[],
        })
      }else{
        message.error(res.msg);
        this.setState({
          loading1:false,
        })
      }
    })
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

  handleSearch = () => {
    API.GET('/znd/v1/customer/batch/handle/syslist').then((res)=>{
        if(res.code === '000000'){
          let item = res.data;
          this.setState({
            nameList:item
          })
        }else{
          message.error(res.msg);
        }
      })
  };

  show=(obj)=>{
    this.setState({
      isShow:2,
      title:'查看合同台账',
      columns:{},
      processId:obj.processId
    })
    this.getDetail(obj.id);
  }


  awaits=(obj)=>{
    this.formRef1.current.resetFields();
    this.setState({
      isModalVisible1:true,
      title:'提醒时间设置',
      contractNo:obj.contractNo,
      remindList:[]
    })

    API.GET('/znd/v1/contract/book/remind/list',{contractNo:obj.contractNo}).then((res)=>{
      if(res.code === '000000'){
          this.setState({
            remindList:res.data||[]
          })
      }else{
        message.error(res.msg);
      }
  })
}

  verify=(obj)=>{
    this.setState({
      isShow:3,
      title:'审批',
      columns:{},
      processId:obj.processId,
      rowData:obj
    })
    this.$WorkFlowRd1.getList(obj.processId);
    this.getDetail(obj.id);
  }

  getDetail= async(customerNo)=>{
    API.GET('/znd/v1/contract/book/detail',{bookId:customerNo}).then((res)=>{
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

  handstart =(e,value)=>{
    this.setState({
      startTime:value
    })
  }

  handstart1 =(e,value)=>{
    this.setState({
      startTime1:value
    })
  }

  handend =(e,value)=>{
    this.setState({
      stopTime:value
    })
  }
  handend1 =(e,value)=>{
    this.setState({
      stopTime1:value
    })
  }

  handleselect =(e)=>{
    console.log(e);
    this.setState({
      status:e
    })
  }
  handleselect1 =(e)=>{
    this.setState({
      status1:e
    })
  }

  resets =()=>{
    this.setState({
      status:'',
      startTime:'',
      stopTime:'',
      searchName:''
    })
    setTimeout(()=>{
            this.getList();
        },0);
  }

  resets1 =()=>{
    this.setState({
      status1:'',
      startTime1:'',
      stopTime1:'',
      searchName1:''
    })
    setTimeout(()=>{
            this.getList1();
        },0);
  }


  hdCancel =()=>{
    this.setState({
      isShow:1
    })
  }

  hdCancel1 =()=>{
    this.setState({
      isModalVisible1:false
    })
  }

  resets2 =()=>{
   let ss = {
      id:'',
      contractNo:'',
      contractTitle:'',
      status:'',
      amount:'',
      type:'',
      termNum:'',
      contractFile:'',
      weCustomerNoList:[],
      otherCustomerNoList:[],
      contractContent:'',
      creditMethod:'',
      remark:'',
      termUnit:'MONTH',
      selt:'',
      selt1:''
    }
    this.setState({
      selectList1:[],
      selectList:[],
      fileList:[],
      forms:ss
    })
  }

    //新增
    addNew=()=>{
      this.formRef.current.resetFields();
      this.resets2();
      this.handleSearch();
      this.setState({
		termTagVal:'',
        isShow:4,
        title:'新增合同台账'
      })
    }

	isHaveTermTag = val => {
		this.setState({termTagVal:val})
	}

    edit=(obj)=>{
      this.formRef.current.resetFields();
      this.resets2();
      API.GET('/znd/v1/contract/book/detail',{bookId:obj.id}).then((res)=>{
            if(res.code === '000000'){
             let forms =  Object.assign(this.state.forms,res.data)
             let fileNewArr = [];
             if(forms.contractFile){
              (forms.contractFile.split(',')||[]).forEach(element=>{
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

            for(var i in forms.otherCustomerList){
              forms.otherCustomerList[i].name = forms.otherCustomerList[i].customerName;
            }
  
            
            for(var i in forms.weCustomerList){
              forms.weCustomerList[i].name = forms.weCustomerList[i].customerName;
            }
  

            this.setState({
			        termTagVal:forms.termTag,
              forms:forms,
              contractNo:obj.contractNo,
              fileList:fileNewArr,
              selectList1:forms.otherCustomerList,
              selectList:forms.weCustomerList,
            })
  
             this.formRef.current.setFieldsValue({
              amount:forms.amount,
			  termTag:forms.termTag,
			  termObj:{
				  termNum:forms.termNum,
				  termUnit:forms.termUnit,
			  },
			  noTermRemark:forms.noTermRemark,
              signTime:moment(forms.signTime),
              contractContent:forms.contractContent,
              type:forms.type,
              id:forms.id,
              contractFile:forms.contractFile,
              remark:forms.remark,
              creditMethod:forms.creditMethod,
              status:forms.status
            })
          }else{
              message.error(res.msg);
          }
      })
      this.setState({
        isShow:4,
        title:'编辑合同台账'
      })
    }


//选择发起人
  handleIn =value=>{
    for(var i in this.state.nameList){
        for(var j in this.state.nameList[i].operatorWrappers){
            if(value ==this.state.nameList[i].operatorWrappers[j].id){
                let tt ={
                    acceptName:this.state.nameList[i].operatorWrappers[j].name,
                    acceptId:this.state.nameList[i].operatorWrappers[j].id   
                }
                let pp = Object.assign(this.state.forms,tt)
                this.setState({
                    forms:pp
                })
            }
        }
    }
}

handleSearchCust = (value,type)=> {
  if(type=='EXTERNAL'){
    //外部
    if (value) {
      API.POST('/znd/v1/customer/list',{pageNum:1,pageSize:10,searchName:value,nature:type}).then((res)=>{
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
  }else{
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
  }
};

handleCust =(value) =>{
  for(var i in this.state.customList){
    if(value ==this.state.customList[i].customerNo){
        let pp = this.state.selectList;  
        pp.push({'customerNo':this.state.customList[i].customerNo,name:this.state.customList[i].name})
        this.setState({
          selectList:pp
        })
    }
  }
}

handleCust1 =(value) =>{
  for(var i in this.state.customList1){
    if(value ==this.state.customList1[i].customerNo){
        let pps = this.state.selectList1;  
        pps.push({'customerNo':this.state.customList1[i].customerNo,name:this.state.customList1[i].name})
        this.setState({
          selectList1:pps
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
    let tt =this.state.forms
    tt.selt ='';
    this.setState({
      forms:tt
    })
  }
}

handleClose1=(i)=>{
  let pp = this.state.selectList1;  
  pp.splice(i,1);
  this.setState({
    selectList1:pp
  })
  if(i==0){
    let tt =this.state.forms
    tt.selt1 ='';
    this.setState({
      forms:tt
    })
  }
  console.log(this.state.selectList1)
}


onFinish = async () => {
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
    termNum:fieldsValue.termObj?fieldsValue.termObj.termNum:'',
    termUnit:fieldsValue.termObj?fieldsValue.termObj.termUnit:'',
    weCustomerNoList:my,
    otherCustomerNoList:dui,
    contractNo:this.state.contractNo
  }
  delete params.termObj;
  let contractFile =[]
  if(this.state.fileList){
    for(var i in this.state.fileList){
      contractFile.push(this.state.fileList[i].response.data.url);
    }
    params.contractFile = contractFile.join(',');
  }
  API.POST('/znd/v1/contract/book/save',params).then((res)=>{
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


onFinish1 = () => {
  let params ={
    ...this.formRef1.current.getFieldsValue(),
    contractNo:this.state.contractNo
  }
  API.POST('/znd/v1/contract/book/remind/add',params).then((res)=>{
    console.log(res);
    if(res.code === '000000'){
        message.success(res.msg);
        this.setState({
          isModalVisible1:false
        })
        this.getList(1);
    }else{
      message.error(res.msg);
    }
  })
}

del=(id)=>{
  API.POST('/znd/v1/contract/book/remind/delete',{id:id}).then((res)=>{
    if(res.code === '000000'){
        message.success(res.msg);
        API.GET('/znd/v1/contract/book/remind/list',{contractNo:this.state.contractNo}).then((res)=>{
          if(res.code === '000000'){
              this.setState({
                remindList:res.data||[]
              })
          }else{
            message.error(res.msg);
          }
      })
    }else{
      message.error(res.msg);
    }
  })
}

  download=()=>{
    let params = new URLSearchParams();
    params.append("key",this.state.searchName);
    params.append("status",this.state.status);
    params.append("startTime",this.state.startTime);
    params.append("stopTime",this.state.stopTime);
    API.downLoad(`/${API.ApiPath}/v1/contract/book/list/export`,params)
  }

  download1=()=>{
    let params = new URLSearchParams();
    params.append("key",this.state.searchName1);
    params.append("status",'2');
    params.append("startTime",this.state.startTime1);
    params.append("stopTime",this.state.stopTime1);
    API.downLoad(`/${API.ApiPath}/v1/contract/book/list/export`,params)
  }

  callbacks=(key)=>{
    if(key==1){
      this.getList();
    }else{
      this.getList1();
    }
  }

	render(){
    let options =[];
    if(this.state.nameList.length>0){
      this.state.nameList.map((d,i) => options.push(
        <Select.OptGroup key={i} label={d.deptName}>
            {
                d.operatorWrappers.map((secondItem,y) =>(
                    <Select.Option key={`${y}${secondItem.id}`} value={secondItem.id}>{secondItem.name}</Select.Option>
                  )
                )
            }
        </Select.OptGroup>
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

    
    const handlePreview = async file => {
      window.open(file.response.data.url)
  };

    const remind=[]
    if(this.state.remindOption){
      this.state.remindOption.map((d,i) => remind.push(
        <Select.Option key={d.key}>{d.value}</Select.Option>
      ));
    }
    

    const bb =[];
    bb.push(
		<>
			<Row>
				<Col span={12}>
					<Form.Item  label="提醒时间" name="remindTime"  className="labelWidth"  rules={[{required: true,message: '请选择提醒时间',}]}>
						<DatePicker placeholder="提醒时间" />
					</Form.Item>
				</Col>
				<Col span="12">
					<Form.Item  label="提醒方式"className="labelWidth"  name="remindType"  rules={[{required: true,message: '请选择提醒方式',}]}>
						<Select>{remind}</Select>
					</Form.Item>
				</Col>
			</Row>
			<Row>
				<Col span={24}>
					<Form.Item  label="提醒内容"   name="remindRemark"  rules={[{required: true,message: '请输入提醒内容',}]}>
						<TextArea autoSize={{ minRows: 5, maxRows: 10 }} className='remarks fillTextarea' placeholder="请输入提醒内容" maxLength={500} showCount   rules={[{required: true,message: '请输入提醒内容',},]}/>
					</Form.Item>
				</Col>
			</Row>
		</>
    )


    const tt =[];
    if(this.state.remindList.length>0){
      this.state.remindList.map((d,j) =>{
      tt.push(<tr key={j}>
        <td className={styles.contentTd}>{d.remindTime}</td>
        <td className={styles.contentTd}>{d.remindRemark}</td>
        <td className={styles.contentTd}><a onClick={() =>this.del(d.id)}>删除</a></td>
    </tr>)  
      })
    }else{
     tt.push( <tr key={123} >
      <td style={{textAlign:'center'}} colSpan="3">暂无数据</td>
  </tr>)
    }

    const qq =[]
    qq.push(
      <Row >
        <div className="bbt">
              <Form.Item  label="id"  name="id"  style={{display:'none'}}><Input /></Form.Item>
              {/* <Form.Item  label="归档编号"className="labelWidth"  >
              </Form.Item>
              <Form.Item  label="合同申请标题"   className="labelWidth" >
              </Form.Item> */}
          </div>
          <div className="bbt">
              {/* <Form.Item  label="合同发起人"className="labelWidth"   >
                   <Select
                      allowClear
                      onChange={this.handleIn}
                      onClear={this.clearLegal}
                      >
                      {options}
                  </Select>
              </Form.Item> */}
            
               
          </div>
          <div className="FromRow">
               <Form.Item  label="金额"className="labelWidth"  name="amount"  rules={[{required: true,message: '请输入金额',},]}>
                   <Input  addonAfter="元"/> 
                </Form.Item>
              <Form.Item  label="合同履行情况" name="status"  className="labelWidth"  rules={[{required: true,message: '请选择',},]}>
                    <Select>
                       <Select.Option key={0}>未签约</Select.Option>
                       <Select.Option key={1}>履行过程中</Select.Option>
                       <Select.Option key={2}>已结束</Select.Option>
                  </Select>
              </Form.Item>
              <Form.Item  label="合同签订日期"className="labelWidth"  name="signTime" rules={[{required: true,message: '请选择',},]}>
                     <DatePicker placeholder="签订日期" />
                </Form.Item>
          </div>
          <div className="FromRow">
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
			<Form.Item  label="合同类别"   className="labelWidth" name="type"  rules={[{required: true,message: '请选择合同类别',},]}>
				<Select >
						{types}
				</Select>           
			</Form.Item>
          </div>

          <div className="ppt">
              <Form.Item  label="我方单位"className="labelWidth"  rules={[{required: true,message: '请选择'},]}>
                    <Select
                          showSearch
                          defaultActiveFirstOption={false}
                          showArrow={false}
                          value={this.state.forms.selt}
                          filterOption={false}
                          style={{marginTop:'3px'}}
                          className={styles.noneBorder}
                          onSearch={(...arg) => this.handleSearchCust(...arg,'INTERNAL')}
                          onChange={(...arg) =>this.handleCust(...arg)}
                          >
                          {Custom}
                      </Select>
                      <div className="tip"> 未搜索到我方单位请联系企管法务部新增</div>
              </Form.Item>
              <div className="tagbox"><span style={{color:'#BA9152'}}>已选中：</span> {selt}</div>
          </div>
          <div className="ppt">
              <Form.Item  label="对方单位"className="labelWidth"  rules={[{required: true,message: '请选择'},]}>
                <Select
                        showSearch
                        defaultActiveFirstOption={false}
                        showArrow={false}
                        value={this.state.forms.selt1}
                        filterOption={false}
                        style={{marginTop:'3px'}}
                        className={styles.noneBorder}
                        onSearch={(...arg) => this.handleSearchCust(...arg,'EXTERNAL')}
                        onChange={(...arg) =>this.handleCust1(...arg)}
                        >
                        {Custom1}
                    </Select><span className="tip">未搜索到单位名称，请前往客户管理新增（若为我方单位，请联系企管法务部新增）</span>
              </Form.Item>
              <div className="tagbox"> <span style={{color:'#BA9152'}}>已选中：</span>{selt1}</div>
          </div>
          <div className="ppt">
              <Form.Item  label="合同主要内容"className="labelWidth" name="contractContent" rules={[{required: true,message: '请输入合同主要内容',},]}>
              <TextArea autoSize={{ minRows: 5, maxRows: 10 }} className='remarks' placeholder="请输入合同主要内容（合同履行地、合同履行期限、合同金额）" style={{width:'100%',borderRadius:'4px'}}   rules={[{required: true,message: '请输入合同主要内容',},]}/>
              </Form.Item>
          </div>
          <div className="ppt">
              <Form.Item  label="增信措施"className="labelWidth"  name="creditMethod">
              <TextArea autoSize={{ minRows: 5, maxRows: 10 }} className='remarks' placeholder="请输入增信措施" style={{width:'100%',borderRadius:'4px'}}    rules={[{required: true,message: '请输入增信措施',},]}/>
              </Form.Item>
          </div>
          <div className="ppt">
              <Form.Item  label="备注"   name="remark">
                  <TextArea autoSize={{ minRows: 5, maxRows: 10 }} className='remarks' placeholder="请输入申请说明" style={{width:'100%',borderRadius:'4px'}} maxLength={500} showCount   rules={[{required: true,message: '请输入申请说明',},]}/>
              </Form.Item>
          </div>
          <div className="ppt">
                <Form.Item  label="合同附件"   className="labelWidth pp" name="contractFile"  rules={[{required: true,message: '请上传合同附件',},]}>
                     <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={this.fileChange} onPreview={handlePreview} multiple listType="picture-card">
                     {this.state.fileList.length >= 10 ? null : <PlusOutlined/>}
                    </Upload>
                </Form.Item>
          </div>
      </Row>
    )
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


		return (
			<div className={`${styles.applyList}`}>
        <div  className={`${styles.card_container} ${this.state.isShow==1?styles.is_show:styles.is_hide}`}>
          <Tabs defaultActiveKey="0"  className="common_tab_card" onChange={this.callbacks}>
           <TabPane tab="履行过程中" key="1">

             <Card bordered={false} hoverable={false} className="common_cardStyle noHover">
             <Form layout="inline" className={styles.filterForm}>
                 <Col>
                     <Form.Item   >
                         <Input placeholder="请输入客户名称/证件号查询" value={this.state.searchName} onChange={this.handleChange}  />
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="履行情况" >
                         <Select  value={this.state.status} onChange={this.handleselect} >
                             <Select.Option key={0}>未签约</Select.Option>
                             <Select.Option key={1}>履行过程中</Select.Option>
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                 <Form.Item label="添加时间" className="dateBox">
                    <DatePicker placeholder="开始日期"  onChange={this.handstart}/>
                    <DatePicker placeholder="结束日期" className="rights" onChange={this.handend}/>
                 </Form.Item>
                 
                 </Col>
                 <Col>
                     <Button  className={`goldBtn`} onClick={() =>this.getList(1)}>查询</Button>
                     <Button  className={`defaultBtn`} onClick={() =>this.resets()}>重置</Button>
                 </Col>
                 <Col style={{marginLeft:'auto'}}>
                     <Button  className={`goldBorderBtn`} onClick={() =>this.addNew()}>新增</Button>
                     <Button  className={`goldBorderBtn`} onClick={() =>this.download()}>导出</Button>
                 </Col>
             </Form>
           </Card>
              <Row className="DeptList" style={{margin:'0 20px 20px'}}>
     						<Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
                   <Table  rowKey={e => e.id}  scroll={{ x: 1500,}}  columns={this.state.list} dataSource={this.state.data}  pagination={paginationProps}/>
     						</Spin>
     				</Row>
           </TabPane>
           <TabPane tab="已结束" key="2">

             <Card bordered={false} hoverable={false} className="common_cardStyle noHover">
             <Form layout="inline"  className={styles.filterForm}>
                 <Col>
                     <Form.Item >
                         <Input placeholder="请输入客户名称/证件号查询" value={this.state.searchName1} onChange={this.handleChange1}   />
                     </Form.Item>
                 </Col>
                 <Col>
                 <Form.Item label="添加时间" className="dateBox">
                    <DatePicker placeholder="开始日期"  onChange={this.handstart1}/>
                    <DatePicker placeholder="结束日期" className="rights" onChange={this.handend1}/>
                 </Form.Item>
                 
                 </Col>
                 <Col>
                     <Button  className={`goldBtn`} onClick={() =>this.getList1(1)}>查询</Button>
                     <Button  className={`defaultBtn` } onClick={() =>this.resets1()}>重置</Button>
                 </Col>
                 <Col style={{marginLeft:'auto'}}>
                     <Button  className={`goldBtn`} onClick={() =>this.download()}>导出</Button>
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
         <ContractShowcheck column={this.state.columns}/>
         <Col style={{textAlign:'center',margin:'40px'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>关闭</Button></Col>
       </div>




      {/* <Modal title={this.state.title} forceRender width={960} visible={this.state.isModalVisible} className="rootBox" onCancel={this.hdCancel} footer={null}>
          <Form   ref={this.formRef} className="common_formStyle accountForm boxs" onFinish={this.onFinish} >
              {qq}
              <Col span={24} className={styles.btns} >
                    <Button className="defaultBtn" onClick={()=>{this.setState({isModalVisible:false})}}>取消</Button>
                    <Button className="goldBtn" onClick={this.onFinish}>保存</Button>
              </Col>  
          </Form>
      </Modal> */}

      <div  className={`${styles.addOredit} ${this.state.isShow==4?styles.is_show:styles.is_hide} common_cardsStyleForApply` }>
        <div className={styles.titles}>{this.state.title}</div>
        <Form   ref={this.formRef} className="common_formStyle1 accountForm" onFinish={this.onFinish} >
        {qq}
          <Col span={24} className={styles.btns} >
          <Button className="defaultBtn" onClick={()=>{this.setState({isShow:1})}}>取消</Button>
                    <Button className="goldBtn" onClick={this.onFinish}>保存</Button>
          </Col>  
        </Form>
      </div>

      <Modal title={this.state.title} forceRender width={960} visible={this.state.isModalVisible1} className="rootBox" onCancel={this.hdCancel1} footer={null}>
          <Form   ref={this.formRef1} className="common_formStyle accountForm boxs" onFinish={this.onFinish1} >
              {bb}
              <Col span={24} className={styles.btns} >
                    <Button className="defaultBtn" onClick={()=>{this.setState({isModalVisible1:false})}}>取消</Button>
                    <Button className="goldBtn" onClick={this.onFinish1}>保存</Button>
              </Col>  
              <table key={2} className={styles.tableStyle} >
                <tbody>
                  <tr>
                    <td className={styles.oddNum}>提醒时间</td>
                    <td className={styles.oddNum}>提醒内容</td>
                    <td className={styles.oddNum}>操作</td>
                  </tr>
                  {tt}
                </tbody>
              </table>
          </Form>
      </Modal>
     </div>
		)
  }
}

export default withRouter(TransferCrmVerify)
