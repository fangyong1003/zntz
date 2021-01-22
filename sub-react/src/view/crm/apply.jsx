import React, {Component} from 'react'
import {Row,Upload,Col, Table, message,Card,Spin, Button, Popconfirm, Modal,Radio, Form, Input,Space,Pagination,Select} from 'antd';
import {observer} from 'mobx-react'
import { PlusCircleOutlined,MinusCircleOutlined,UploadOutlined,CaretDownOutlined,CaretUpOutlined} from '@ant-design/icons';
import * as API from '../../api/index'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
import CrmShow from '../../components/crm/crmShow.jsx'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
const { TextArea } = Input;
const layout = {
  labelCol: {
    span: 8,
  },
  wrapperCol:{
    span:16
  }
};
class Apply extends Component {
  formRef = React.createRef();
  formRef1 = React.createRef();
  formRef2 = React.createRef();
      state={
        placeholder:"请输入客户名称进行搜索",
        list: [
          {
            title: '客户编号',
            dataIndex: 'customerNo',
            key: 'customerNo',
            width:180
          },
          {
            title: '客户名称',
            dataIndex: 'name',
            key: 'name',
            width:150
          },
          {
            title: '证件类型',
              width:120,
            render:(text,record) =>(<div>{record.type=='PERSON'?'身份证号':'社会信用代码'}</div>)
          },
          {
            title: '证件号',
            dataIndex: 'certNumber',
            key: 'certNumber',
              width:180
          },
          {
            title: '客户类型',
            dataIndex: 'type',
            key: 'type',
              width:120,
            render:(text,record) =>(<div>{record.type=='PERSON'?'个人':'企业'}</div>)
          },
          {
            title: '联系人姓名',
            dataIndex: 'relatedName',
            key: 'relatedName',
            width:120
          },
          {
            title: '联系人电话',
            dataIndex: 'relatedNumber',
            key: 'relatedNumber',
            width:150
          },
          {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            width:80,
            render:(text,record) =>(<div>{this.statusStr(record.status)}</div>)
          },
          {
            title: '操作',
            key: 'action',
            width:180,
              fixed: 'right',
            render: (text, record) => {
              return (
                <Space size="middle">
                     {ishasBtn(this.props.location.state,'编辑')?<Col><a className="goldLink" onClick={()=>this.editItem(record)}>编辑</a></Col>:''}
                     {
                       ishasBtn(this.props.location.state,'删除')?
                       <Col>
                         <Popconfirm
                            title="请确认是否删除该客户！"
                            onConfirm={() => this.delt(record.customerNo)}
                            okText="确定"
                            cancelText="否"
                          >
                           <a className="goldLink">删除</a>
                          </Popconfirm>
                        </Col>:''
                     }
                     {ishasBtn(this.props.location.state,'查看')?<Col><a className="goldLink" onClick={()=>this.show(record)}>查看</a></Col>:''}
                </Space>
              )
            },
          },
        ],
        title:'新增',
        loading:false,
        flag:false,
        confirm:false,
        data:[],
        type1:'',
        searchName:'',
        page:1,
        pageSize:10,
        total:1,
        disableds:false,
        nameList:[],
        typeOption:[
          {label:'全部',value:-1},
          {label:'草稿',value:0},
          {label:'审批中',value:1},
          {label:'启用',value:2},
          {label:'失败',value:3},
        ],
        bankList:[
          {
            bankNo:'',
            bankName:'',
            bankAccountNo:'',
            bankAccountName:''
          },
        ],
        rdList:[],
        checkIn:{

        },
        isShow:1, //1 显示列表 2显示操作 3显示修改记录
        isleagle:false,
        type:'PERSON',
        nature:'INTERNAL',
        columns:{},
        accountName:'',
        files:{
          certPath:'',
          legalPath:'',
          actualPath:'',
          otherPath:''
        }
      }
  	componentWillMount(){
  		this.getList();
      console.log(this)
  	}

  statusStr =(status)=>{
    switch (status) {
      case '0':
        return '草稿'
        break;
      case '1':
        return '审批中'
        break;
      case '2':
        return '启用'
        break;
      case '3':
        return '失败'
        break;
    }
  }

	addItem = async(type) => {
    this.setState({
      isShow:2,
      title:'新增客户',
      type:'PERSON',
      nature:type==1?'INTERNAL':'EXTERNAL'
    });
    //设置默认个人
    await	this.formRef.current.setFieldsValue({
        type:'PERSON'
      });
	}

  editItem =async(record) =>{
    console.log(record);
    this.setState({
      isShow:2,
      title:'编辑客户',
      type:record.type,
    });
    await	this.formRef.current.setFieldsValue({
        name:record.name,
        certNumber:record.certNumber,
        customerNo:record.customerNo,
        relatedName:record.relatedName,
        relatedNumber:record.relatedNumber,
        type:record.type,
        status:record.status
      });
      this.getDetail(record.customerNo,record.type);
  }

  delt =(customerNo)=>{
    API.GET('/znd/v1/customer/apply/delete',{customerNo:customerNo}).then((res)=>{
      if(res.code === '000000'){
        message.success(res.msg);
        this.getList();
      }else{
        message.error(res.msg);
      }

  })
}

  getDetail= async(customerNo,type)=>{
    API.GET('/znd/v1/customer/apply/view',{customerNo:customerNo}).then((res)=>{
      if(res.code === '000000'){
        let datas =res.data;
        console.log(datas);
        if(type=='PERSON'){
          //个人
            this.formRef.current.setFieldsValue({
              certPath:datas.certPath,
              nature:datas.nature,
              otherPath:datas.otherPath,
              phoneNumber:datas.phoneNumber,
              seatNumber:datas.seatNumber,
              customerBankFormList:datas.customerBankApplyWrappers||[],
            });
            for(var i in datas.recordViewWrappers){
              datas.recordViewWrappers[i].flag =false;
            }
            this.setState({
              bankList:datas.customerBankApplyWrappers||[{
                  bankNo:'',
                  bankName:'',
                  bankAccountNo:'',
                  bankAccountName:''
                },],
                rdList:datas.recordViewWrappers||[],
                columns:datas,
                accountName:datas.name
            })
        }else{
          //企业
          	this.formRef.current.setFieldsValue({
            actualIdNo:datas.actualIdNo,
            actualName:datas.actualName,
            actualPath:datas.actualPath,
            certPath:datas.certPath,
            customerBankFormList:datas.customerBankApplyWrappers||[],
            legalActualConsistent:datas.legalActualConsistent,
            legalIdNo:datas.legalIdNo,
            legalName:datas.legalName,
            legalPath:datas.legalPath,
            nature:datas.nature,
            otherPath:datas.otherPath,
            phoneNumber:datas.phoneNumber,
            seatNumber:datas.seatNumber
            });
            for(var i in datas.recordViewWrappers){
              datas.recordViewWrappers[i].flag =false;
            }
            this.setState({
              bankList:datas.customerBankApplyWrappers||[{
                  bankNo:'',
                  bankName:'',
                  bankAccountNo:'',
                  bankAccountName:''
                }],
              rdList:datas.recordViewWrappers||[],
              columns:datas,
              accountName:datas.name
            })
        }

      }else{
        message.error(res.msg);
        this.setState({
          loading:false,
        })
      }
    })
  }

  change =()=>{
    this.setState({
      title:'变更客户性质',
      isShow:4
    })
  }

  del =(customerNo) =>{
    API.POST('/znd/v1/customer/apply/delete',{customerNo:customerNo}).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        this.getList();
      }else{
        message.error(res.msg);
        this.setState({
          loading:false,
        })
      }
    })
  }

  show =(obj) =>{
    this.getDetail(obj.customerNo,obj.type);
    this.setState({
      isShow:5,
      title:'查看客户',
    })
  }

	getList = () => {
    this.setState({
      loading:true,
    })
    API.POST('/znd/v1/customer/apply/list',{searchName:this.state.searchName,type:this.state.type1,pageNum:this.state.page,pageSize:10}).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        this.setState({
          data:res.data.applySearchDTOList||[],
          loading:false,
          total:res.data.totalCount
        })
      }else{
        message.error(res.msg);
        this.setState({
          loading:false,
        })
      }
    })
	}


  pageChange =  (pagination) =>{
    this.setState({
      page:pagination
    })
    console.log(this.state.page);
    setTimeout(()=>{
          	this.getList();
        },0);

  }
  handleCancel =()=>{
    this.setState({
      isShow:1
    })
  }

  handleChange =(e,value)=>{
    console.log(e.target.value);
    this.setState({
      searchName:e.target.value
    })
  }

  handleChange1 =(e)=>{
    this.setState({
      type1:e
    })
  }

  resets =()=>{
    console.log(this.formRef1.current);
    this.formRef1.current.resetFields()
  }

  onGenderChange =(value)=>{
    this.setState({
      type:value
    })
  }



  onFinish = (index) => {
    var bank =this.state.bankList;
    bank[0].bankAccountName =this.state.accountName;
    this.setState({
      bankList:bank
    })
    if(index==2){
        //校验提交
       const fieldsValue =  this.formRef.current.validateFields();
       console.log(fieldsValue);
       this.checkCusm({...this.formRef.current.getFieldsValue(),companyName:this.formRef.current.getFieldsValue().name},index)
    }else{
      //不校验提交或者保存
      this.submits(index)
    }
  }

  checkCusm=(obj,index)=>{
    API.POST('/znd/v1/customer/apply/check',obj).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        if(!res.data.result){
            //校验不通过
          this.setState({
            confirm:true,
            checkFlag:res.data.result,
            index:index,
          })
        }else{
          //校验通过
          this.setState({
            checkFlag:res.data.result,
          })
           this.submits(index);
        }
      }else{
        message.error(res.msg);
      }
    })
  }

  forceSub =()=>{
    this.setState({
      mustSubmit:true,
    })
    this.submits(this.state.index);
  }

  submits=(index)=>{
    let params;
    //个人
    if(this.formRef.current.getFieldsValue().type=='PERSON'){
      params ={
        ...this.formRef.current.getFieldsValue(),
        ...this.state.files,
        processModelId:'',
        nature:this.state.nature,
        operType:index,
        email:'',
        checkFlag:this.state.checkFlag,
        mustSubmit:this.state.mustSubmit,
        customerBankFormList:this.state.bankList,
      }
      console.log(params);
      API.POST('/znd/v1/customer/apply/person',params).then((res)=>{
        console.log(res);
        if(res.code === '000000'){
            message.success(res.msg);
            this.setState({
              isShow:1
            })
            this.getList();
        }else{
          message.error(res.msg);
          this.setState({
            loading:false,
          })
        }
      })
    }else{
      params ={
        ...this.formRef.current.getFieldsValue(),
        ...this.state.files,
        processModelId:'',
        nature:this.state.nature,
        operType:index,
        email:'',
        checkFlag:this.state.checkFlag,
        mustSubmit:this.state.mustSubmit,
        customerBankFormList:this.state.bankList,
        customerEntRelateForm:{
          actualCustomerNo:'',
          actualIdNo:this.formRef.current.getFieldsValue().actualIdNo,
          actualName:this.formRef.current.getFieldsValue().actualName,
          legalActualConsistent:this.formRef.current.getFieldsValue().legalActualConsistent,
          legalCustomerNo:'',
          legalIdNo:this.formRef.current.getFieldsValue().legalIdNo,
          legalName:this.formRef.current.getFieldsValue().legalName,
          relatedCustomerNo:'',
          relatedIdNo:this.formRef.current.getFieldsValue().relatedIdNo,
          relatedName:this.formRef.current.getFieldsValue().relatedName,
        },
      }
      console.log(params);
      API.POST('/znd/v1/customer/apply/ent',params).then((res)=>{
        console.log(res);
        if(res.code === '000000'){
            message.success(res.msg);
            this.setState({
              isShow:1
            })
            this.getList();
        }else{
          message.error(res.msg);
          this.setState({
            loading:false,
          })
        }
      })
    }

  }

  changeleagl=(e)=>{
    if(e.target.value==1){
      //是
      this.setState({
        isleagle:true
      })
    }else{
      //否
      this.setState({
        isleagle:false
      })
    }
  }


  delColumn=(i)=>{
    var items = this.state.bankList;
    if(items.length!=1){
      items.splice(i, 1);
      this.setState({
        bankList:items
      })
    }else{
      message.error('至少保留一项');
    }

  }
  addColumn=(i)=>{
    let oo =this.state.bankList;
    oo.push({
        bankAccountName:this.state.accountName,
        bankNo:'',
        bankName:'',
        bankAccountNo:''
      })

    this.setState({
      bankList:oo
    })

  }
  //获取银行索引
  getBank=(name,i)=>{
    API.GET('/znd/v1/customer/bank/list',{fullName:name}).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        let item = this.state.bankList;
        item[i].bankAccountNo = res.data[0].lineNumber;
        this.setState({
          bankList:item
        })
      }else{
        message.error(res.msg);
        this.setState({
          loading:false,
        })
      }
    })
  }

  setBankName =(e,i)=>{
    let item = this.state.bankList;
    item[i].bankName = e.target.value;
    this.getBank(e.target.value,i);
    this.setState({
      bankList:item
    })
  }

  setBankNo =(e,i)=>{
    let item = this.state.bankList;
    item[i].bankNo = e.target.value;
    this.setState({
      bankList:item
    })
  }



  showRecord=(flag)=>{
    this.setState({
      title:'修订记录',
      isShow:3,
      flag:flag
    })
  }

  showDetail=(processId)=>{


  }

  cancelRecord =()=>{
    if(this.state.flag){
      //编辑返回
      this.setState({
        title:'编辑',
        isShow:2
      })
    }else{
      //查看返回
      this.setState({
        title:'查看客户',
        isShow:5
      })
    }
  }

  getWorkFlow=(processId)=>{
    API.GET('/znd/v1/approval/common/use/apply/process',{processId:processId}).then((res)=>{
      if(res.code === '000000'){
        let datas =res.data;
        this.setState({
          workFlow:datas
        })
      }else{
        message.error(res.msg);
      }
    })

  }

  changeType=()=>{
    const fieldsValue = this.formRef2.current.validateFields();
    let params ={
      ...this.state.checkIn,
      operType:4
    }
    API.POST('/znd/v1/customer/apply/person',params).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
          message.success(res.msg);
          this.setState({
            isShow:1
          })
      }else{
        message.error(res.msg);
        this.setState({
          loading:false,
        })
      }
    })


  }

  changeName=(e)=>{
    this.setState({
      accountName:e.target.value
    })
  }

  changeBlock =(j)=>{
    let pp =this.state.columns.recordViewWrappers;
    pp[j].flag =!pp[j].flag;
    this.setState({
      rdList:pp
    })
  }

  checkFile = (rule, value, callback) => {
    console.log(value)
    if (value.length) {
      callback();
      return;
    }
    callback('必填项');
  }


  getFileUrl = (pp) =>{
          const _this = this;
          const props = {
            name: 'file',
            action: '/znd/v1/upload/file',
            fileList:this.state.fileList,
            maxCount:1,
            onChange(info) {
              if (info.file.status !== 'uploading') {
                console.log(info.file, info.fileList);
              }
              if (info.file.status === 'done') {
                message.success(`${info.file.name}上传成功`);
                let tt =_this.state.files
                if(pp==1){
                  tt.certPath =info.file.response.data.url;
                }
                if(pp==2){
                  tt.legalPath=info.file.response.data.url;
                }
                if(pp==3){
                  tt.actualPath=info.file.response.data.url;
                }
                if(pp==4){
                  tt.otherPath=info.file.response.data.url;
                }
                _this.setState({
                  files:tt
                });
              } else if (info.file.status === 'error') {
                message.error(`${info.file.name} 上传失败`);
              }
            },
          };
          return props;
        }

      delFile =(file,pp)=>{
      var tt =this.state.files;
        if(pp==1){
          tt.certPath =[];
        }
        if(pp==2){
          tt.legalPath =[];
        }
        if(pp==3){
          tt.actualPath =[];
        }
        if(pp==4){
          tt.otherPath =[];
        }
        this.setState({
          files:tt
        })
      }

      cancels=()=>{
        this.setState({
          confirm:false
        })
      }


  handleSearch = value => {
    if (value) {
      API.GET('/znd/v1/customer/get',{name:value}).then((res)=>{
        if(res.code === '000000'){
          let item = res.data;
          this.setState({
            nameList:item
          })
        }else{
          message.error(res.msg);
        }
      })
    } else {
      this.setState({ nameList: [] });
    }
  };

  handleChangeName = value => {
    for(var i in this.state.nameList){
        if(value ==this.state.nameList[i].customerNo){
            this.setState({
              checkIn:this.state.nameList[i]
            })
        }
    }

  };

	render(){
    //分页
    const paginationProps = {
         showSizeChanger: false,//设置每页显示数据条数
         showQuickJumper: false,
         showTotal: () => `共${this.state.total}条`,
         pageSize: this.state.pageSize,
         total: this.state.total,  //数据的总的条数
         onChange: (current) => this.pageChange(current), //点击当前页码
     }
     const props = {

    };

    //银行
    let tt=[];
    this.state.bankList.map((item,i) =>tt.push(
      <tr  key={i}>
        <td>{this.state.accountName}</td>
        <td><Input value={item.bankNo} onChange={(...arg)=>this.setBankNo(...arg,i)}/></td>
        <td><Input value={item.bankName} onChange={(...arg)=>this.setBankName(...arg,i)}/></td>
        <td>{item.bankAccountNo}</td>
        <td>
          <span ><MinusCircleOutlined style={{color: '#ba9152',fontSize:20}} onClick={()=>this.delColumn(i)}/></span>
          {i==0?<span style={{marginLeft:10}}><PlusCircleOutlined style={{color: '#ba9152',fontSize:20}}  onClick={()=>this.addColumn(i)}/></span>:''}
        </td>
      </tr>
    ))

    let options =[];
    if(this.state.nameList.length>0){
      this.state.nameList.map((d,i) => options.push(
        <Select.Option key={d.customerNo}>{d.name}</Select.Option>
      ));
    }


    //记录
    let recordList =[];

    this.state.rdList.map((items,j) =>recordList.push(
      <table className={styles.tableStyle} key={j}>
        <tbody>
         <tr>
             <td  className={styles.oddNum} onClick={()=>this.changeBlock(j)}>
                 修订人
                 <span className={`${items.flag?styles.is_showInline:styles.is_hide}`}>
                   <CaretUpOutlined   style={{color: '#ba9152'}}/>
                 </span>
                 <span className={`${!items.flag?styles.is_showInline:styles.is_hide}`} >
                 <CaretDownOutlined style={{color:'#ba9152'}}/>
               </span>
             </td>
             <td>{items.applyOperatorName}</td>
             <td className={styles.oddNum}>修订时间</td>
             <td>{items.updateTime}</td>
             <td className={styles.oddNum}>审批记录</td>
             <td><a className={styles.shows} onClick={()=>this.showDetail(items.processId)}>查看</a></td>
         </tr>
        </tbody>
        <tbody className={`${items.flag?'':styles.is_hide}`}>
          <tr>
              <td className={styles.tdtitle} colSpan={2}>修订字段</td>
              <td className={styles.tdtitle} colSpan={2}>更新前</td>
              <td className={styles.tdtitle} colSpan={2}>更新后</td>
          </tr>
          {
               items.modifyRecordViewWrappers.map((secondItem,y) =>(
                 <tr key={y}>
                     <td colSpan={2}>{secondItem.fieldTitle}</td>
                     <td colSpan={2}>{secondItem.fieldBefore}</td>
                     <td colSpan={2}>{secondItem.fieldAfter}</td>
                 </tr>
               )
             )
           }
        </tbody>
      </table>
    ))

  let qq =[]
  if(this.state.type=='PERSON'){
    qq.push(
      <Row gutter={24} key={1}>
          <Form.Item  label="customerNo"  name="customerNo"  style={{display:'none'}}><Input /></Form.Item>
            <Col span={8} >
              <Form.Item  label="客户名称"  name="name" rules={[{required: true,message: '请填写客户名称',},]}>
                <Input onChange={this.changeName}/>
              </Form.Item>
            </Col>
            <Col span={8} >
              <Form.Item  label="客户类型"  name="type" rules={[{required: true,message: '请选择客户类型',},]}>
                  <Select  onChange={this.onGenderChange} >
                    <Select.Option  value="COMPANY">企业</Select.Option>
                    <Select.Option  value="PERSON">个人</Select.Option>
                  </Select>
              </Form.Item>
            </Col>
            <Col span={8} >
              <Form.Item  label="客户性质" >{this.state.nature=='INTERNAL'?'内部客户':'外部客户'}</Form.Item>
            </Col>
            <Col span={8} >
              <Form.Item  label="证件类型"  >
                {this.state.type=='PERSON'?'身份证':'营业执照'}
              </Form.Item>
            </Col>
            <Col span={8} >
              <Form.Item  label="证件号"  name="certNumber" rules={[{required: true,message: '请填写证件号',},]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8} >
              <Form.Item  label="手机号"  name="phoneNumber" rules={[{required: true,message: '请填写手机号',},]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8} >
                <Form.Item  label="座机号"  name="seatNumber" rules={[{required: true,message: '请填写座机号',},]}>
                  <Input />
                </Form.Item>
            </Col>
            <Col span={8} >
                <Form.Item  label="身份证"  name="certPath"  rules={[{ required: true, message: '身份证为必填项' }]}>
                  <Upload  {...this.getFileUrl(1)} onRemove={(...arg)=>this.delFile(...arg,1)}>
                      <Button icon={<UploadOutlined />}>上传文件</Button>
                    </Upload>
                </Form.Item>
            </Col>
            <Col span={8} >
              <Form.Item  label="其他资料"  name="otherPath" >
                <Upload  {...this.getFileUrl(4)} onRemove={(...arg)=>this.delFile(...arg,4)}>
                    <Button icon={<UploadOutlined />}>上传文件</Button>
                  </Upload>
              </Form.Item>
            </Col></Row>
      )
  }else{
    qq.push(<Row gutter={24} key={2}>
        <Form.Item  label="customerNo"  name="customerNo"  style={{display:'none'}}><Input /></Form.Item>
          <Col span={8} >
            <Form.Item  label="客户名称"  name="name" rules={[{required: true,message: '请填写客户名称',},]}>
              <Input />
            </Form.Item>
          </Col>
          <Col span={8} >
            <Form.Item  label="客户类型"  name="type" rules={[{required: true,message: '请选择客户类型',},]}>
                <Select  onChange={this.onGenderChange}>
                  <Select.Option  value="COMPANY">企业</Select.Option>
                  <Select.Option  value="PERSON">个人</Select.Option>
                </Select>
            </Form.Item>
          </Col>
          <Col span={8} >
            <Form.Item  label="客户性质" >{'外部客户'}</Form.Item>
          </Col>
          <Col span={8} >
            <Form.Item  label="证件类型"  >
              {this.state.type=='PERSON'?'身份证':'营业执照'}
            </Form.Item>
          </Col>
          <Col span={8} >
            <Form.Item  label="证件号"  name="certNumber" rules={[{required: true,message: '请填写证件号',},]}>
              <Input />
            </Form.Item>
          </Col>
          <Col span={8} >
            <Form.Item rules={[{required: true,message: '请选择是否实控人',},]}  label="法人是否实控人"  name="legalActualConsistent" >
              <Radio.Group onChange={this.changeleagl} >
                 <Radio value={'1'}>是</Radio>
                 <Radio value={'0'}>否</Radio>
               </Radio.Group>
            </Form.Item>
          </Col>
          <Col span={8} >
            <Form.Item  label="法人姓名"  name="legalName" rules={[{required: true,message: '请填写法人姓名',},]}>
              <Input />
            </Form.Item>
          </Col>
          <Col span={8} >
            <Form.Item  label="法人身份证号"  name="legalIdNo" rules={[{required: true,message: '请填写法人身份证号',},]}>
              <Input />
            </Form.Item>
          </Col>
          <Col span={8} >  </Col>
            { this.state.isleagle?'':
                  <Col span={8} >
                    <Form.Item  label="实控人姓名"  name="actualName" rules={[{required: true,message: '请填写实控人姓名',},]}>
                      <Input />
                    </Form.Item>
                  </Col>
            }
            { this.state.isleagle?'':
                <Col span={8} >
                  <Form.Item  label="实控人身份证号"  name="actualIdNo" rules={[{required: true,message: '请填写实控人身份证号',},]}>
                    <Input />
                  </Form.Item>
                </Col>
            }
            { this.state.isleagle?'':
                <Col span={8} ></Col>
            }
            <Col span={8} >
              <Form.Item  label="联系人姓名"  name="relatedName" >
                <Input />
              </Form.Item>
            </Col>
            <Col span={8} >
              <Form.Item  label="联系人电话"  name="relatedIdNo" >
                <Input />
              </Form.Item>
            </Col>
            <Col span={8} >  </Col>
              <Col span={8} >
                  <Form.Item  label="营业执照"  name="certPath" rules={[{ required: true, message: '身份证为必填项' }]}>
                    <Upload {...this.getFileUrl(1)}>
                        <Button icon={<UploadOutlined />}>上传文件</Button>
                      </Upload>
                  </Form.Item>
              </Col>
              <Col span={8} >
                  <Form.Item  label="法人身份证"  name="legalPath" rules={[{ required: true, message: '身份证为必填项' }]}>
                    <Upload {...this.getFileUrl(2)}>
                        <Button icon={<UploadOutlined />}>上传文件</Button>
                      </Upload>
                  </Form.Item>
              </Col>
              <Col span={8} >
                  <Form.Item  label="实控人身份证"  name="actualPath">
                    <Upload {...this.getFileUrl(3)}>
                        <Button icon={<UploadOutlined />}>上传文件</Button>
                      </Upload>
                  </Form.Item>
              </Col>
              <Col span={8} >
                  <Form.Item  label="其他资料" name="otherPath" >
                    <Upload {...this.getFileUrl(4)}>
                        <Button icon={<UploadOutlined />}>上传文件</Button>
                      </Upload>
                  </Form.Item>
              </Col>
        </Row>)
  }

		return (

			<div className={`${styles.applyList}`}>
        <Modal title="温馨提示" visible={this.state.confirm}  footer={null} width={440}>
           <div style={{textAlign:'center',marginBottom:20}}>信息校验不通过，是否强制提交</div>
           <Col style={{textAlign:'center'}}><Button className="defaultBtn"  onClick={this.cancels}>取消</Button>
           <Button className="goldBtn"  onClick={this.forceSub}>确定</Button></Col>
         </Modal>
        <div  className={`${styles.addOredit} ${this.state.isShow==2?styles.is_show:styles.is_hide}`}>
            <div className={styles.titles}>{this.state.title}</div>
            <Form
                {...layout}
                 ref={this.formRef}
                onFinish={this.onFinish}
              >
              {qq}
                 <table className={styles.tableStyle}>
                   <tbody>
                     <tr >
                        <td colSpan={5} className={styles.tabTitle}>银行账户信息</td>
                    </tr>
                    <tr>
                        <td>户名</td>
                        <td>银行账号</td>
                        <td>开户行名称</td>
                        <td>开户行号</td>
                        <td>操作</td>
                    </tr>
                    {tt}
                   </tbody>
                 </table>
                  <Col span={24} ><Button  className="goldBorderBtn" onClick={()=>this.showRecord(true)}>修订记录</Button></Col>
                   <Col span={24} className={styles.btns} >
                    <Button className="defaultBtn" onClick={()=>{this.setState({isShow:true})}}>取消</Button>
                    <Button className="goldBtn" onClick={()=>this.onFinish(1)}>保存</Button>
                    <Button className="goldBtn"onClick={()=>this.onFinish(2)}>提交（校验）</Button>
                    <Button className="goldBtn" onClick={()=>this.onFinish(3)}>提交（不校验）</Button>
                   </Col>
              </Form>
        </div>
        <div  className={`${this.state.isShow==1?styles.is_show:styles.is_hide}`}>
          <Card bordered={false} hoverable={true}  className="common_cardStyle">
          <Form layout="inline" initialValues={{type:'PERSON',}} ref={this.formRef1} className={styles.filterForm} >
            <Row>
              <Col>
                  <Form.Item  >
                      <Input placeholder="请输入客户名称/证件号查询" value={this.state.searchName} onChange={this.handleChange}  />
                  </Form.Item>
              </Col>
              <Col>
                  <Form.Item label="客户类型：" >
                      <Select onChange={this.handleChange1} value={this.state.type1}>
                        <Select.Option  value="">全部</Select.Option>
                        <Select.Option  value="COMPANY">企业</Select.Option>
                        <Select.Option  value="PERSON">个人</Select.Option>
                      </Select>
                  </Form.Item>
              </Col>
              <Col>
                  <Button className={`${styles.tt} goldBtn`}  onClick={() =>this.getList()}>查询</Button>
                  <Button className={`${styles.tt} defaultBtn` }  onClick={() =>this.resets()}>重置</Button>
              </Col>
              <Col className={styles.rightBtn}>
                  <Button className={`${styles.tt} goldBorderBtn`}   onClick={()=>{this.change()}}>变更客户性质</Button>
                  <Button className={`${styles.tt} goldBorderBtn`}  onClick={()=>{this.addItem(1)}}>新增内部单位</Button>
                  <Button className={`${styles.tt} goldBorderBtn`} onClick={()=>{this.addItem(2)}}>新增外部客户</Button>
              </Col>
            </Row>
          </Form>
        </Card>
  				<Row className="DeptList" style={{margin:20}}>
  						<Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
                <Table rowKey={e => e.customerNo}  scroll={{ x: 1500,}} columns={this.state.list} dataSource={this.state.data}   pagination={paginationProps}/>
  						</Spin>
  				</Row>
      </div>
      <div  className={`${styles.addOredit} ${this.state.isShow==3?styles.is_show:styles.is_hide}`}>
        <div className={styles.titles}>{this.state.title}</div>
        {recordList}
        <Button className="goldBorderBtn" onClick={this.cancelRecord}>取消</Button>
      </div>
      <div  className={`${styles.addOredit} ${this.state.isShow==4?styles.is_show:styles.is_hide}`}>
        <div className={styles.titles}>{this.state.title}</div>
          <Form
              {...layout}
               ref={this.formRef2}
            >
                <Row gutter={24} key={2}>
                      <Col span={24}><Col span={8} >
                        <Form.Item  label="客户名称" name="name" rules={[{ required: true, message: '身份证为必填项' }]}>
                          <Select
                            showSearch
                            placeholder={this.state.placeholder}
                            defaultActiveFirstOption={false}
                            showArrow={false}
                            filterOption={false}
                            onSearch={this.handleSearch}
                            onChange={this.handleChangeName}
                            notFoundContent={null}
                            >
                            {options}
                            </Select>
                        </Form.Item>
                      </Col>
                    </Col>
                      <Col span={8}>
                        <Form.Item  label="客户类型" >
                          {this.state.checkIn.type==null?'':this.state.checkIn.type=='PERSON'?'个人':'企业'}
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item  label="客户性质" >
                          {this.state.checkIn.nature==null?'':this.state.checkIn.nature=='INTERNAL'?'内部':'外部'}
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item  label="证件类型" >
                          {this.state.checkIn.type==null?'':this.state.checkIn.type=='PERSON'?'身份证':'营业执照'}
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item  label="证件号"  >
                          {this.state.checkIn.certNumber}
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Col span={8}>
                          <Form.Item  label="变更原因"  name="remark" rules={[{ required: true, message: '变更原因为必填项' }]}>
                              <TextArea autoSize={{ minRows: 2, maxRows: 6 }} placeholder="请输入备注" style={{width:'250px'}} maxLength={500}/>
                          </Form.Item>
                        </Col>
                      </Col>
                </Row>
                 <Col span={24} className={styles.btns} >
                   <Button className="defaultBtn" onClick={()=>{this.setState({isShow:1})}}>取消</Button>
                   <Button className="goldBtn" onClick={this.changeType}>确定</Button>
                 </Col>
            </Form>
      </div>
      <div  className={`${styles.addOredit} ${this.state.isShow==5?styles.is_show:styles.is_hide}`}>
        <div className={styles.titles}>{this.state.title}</div>
        <CrmShow column={this.state.columns}/>
          <Col span={24} ><Button className="goldBorderBtn" onClick={()=>this.showRecord(false)}>修订记录</Button></Col>
        <Col style={{textAlign:'center'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>关闭</Button></Col>
      </div>
			</div>
		)
  }
}

export default withRouter(Apply)
