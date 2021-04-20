  import React, {Component} from 'react'
import {Row, Col,Tabs,Table,Card,message, Spin, Button, Modal, Form, Input,Select,DatePicker,Upload} from 'antd';
import { UploadOutlined} from '@ant-design/icons';
import * as API from '../../api/index'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
import '@assets/css/crmVerify.scss'
import CrmTrans from '@/components/crm/crmShowTrans.jsx'
import WorkFlowRd from '@/components/workFlow/workFlowRecord.jsx'
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { withRouter } from 'react-router-dom'
import {tableStyleFun } from '@public/'
const { TabPane } = Tabs;
const { TextArea } = Input;
class TransferCrmVerify extends Component {
  formRef = React.createRef();
      state={
        visibles:false, 
        list: [
          {
            title: '序号',
            dataIndex: 'id',
            key: 'id',
            width:190
          },
          {
            title: '合同类别',
            dataIndex: 'contractNo',
            key: 'contractNo',
            width:200,
          },
          {
            title: '我方单位',
            width:150,
            dataIndex: 'signTime',
            key: 'signTime',
          },
          {
            title: '对方单位',
            width:150,
            dataIndex: 'signTime',
            key: 'signTime',
          },
          {
            title: '合同期限',
            width:150,
            dataIndex: 'contractApplyOperatorName',
            key: 'contractApplyOperatorName',
          },
          {
            title: '合同金额（元）',
            width:150,
            dataIndex: 'amount',
            key: 'amount',
          },
          {
            title: '合同履行情况',
            width:150,
            dataIndex: 'statusName',
            key: 'statusName',
          },
          {
            title: '合同期限',
            width:150,
            render:(text,record) =>(<div>{record.termNum}{record.termUnitName}</div>)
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
                      ishasBtn(this.props.location.state,'审批')?<Col> <a className="goldLink" onClick={()=>this.edit(record)}>编辑</a></Col>:''
                    }
                    {
                      ishasBtn(this.props.location.state,'查看')?<Col><a className="goldLink" onClick={()=>this.show(record)}>查看</a></Col>:''
                    }
                     {
                      ishasBtn(this.props.location.state,'查看')?<Col><a className="goldLink" onClick={()=>this.awaits(record)}>提醒</a></Col>:''
                    }
                </>
              )
            },
          },
        ],
        list1: [
          {
            title: '序号',
            dataIndex: 'id',
            key: 'id',
            width:190
          },
          {
            title: '合同类别',
            dataIndex: 'contractNo',
            key: 'contractNo',
            width:200,
          },
          {
            title: '我方单位',
            width:150,
            dataIndex: 'signTime',
            key: 'signTime',
          },
          {
            title: '对方单位',
            width:150,
            dataIndex: 'signTime',
            key: 'signTime',
          },
          {
            title: '合同期限',
            width:150,
            dataIndex: 'contractApplyOperatorName',
            key: 'contractApplyOperatorName',
          },
          {
            title: '合同金额（元）',
            width:150,
            dataIndex: 'amount',
            key: 'amount',
          },
          {
            title: '合同履行情况',
            width:150,
            dataIndex: 'statusName',
            key: 'statusName',
          },
          {
            title: '合同期限',
            width:150,
            render:(text,record) =>(<div>{record.termNum}{record.termUnitName}</div>)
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
                        ishasBtn(this.props.location.state,'查看')?<Col><a className="goldLink" onClick={()=>this.show1(record)}>查看</a></Col>:''
                      }
                </>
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
        typeOption:[
          {label:'全部',value:''},
          {label:'草稿',value:0},
          {label:'审批中',value:1},
          {label:'已审批',value:2},
        ],
        flag:false,
        rangeOption:[]
      }
  	componentWillMount(){
  		this.getList();
      this.getList1();
  	}



	getList = async(obj) => {
    this.setState({
      loading:true,
    })
    API.POST('/znd/v1/contract/book/running',{key:this.state.searchName,enablePaging:true,type:this.state.type,pageNum:obj?obj:this.state.page,pageSize:this.state.pageSize,range:this.state.range,}).then((res)=>{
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

  
  getRange=()=>{
    API.GET('/znd/v1/contract/projectRangeType').then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        let tt =[];
        for (var key in res.data) {
            tt.push({'key':key,'value': res.data[key]});
        }
        this.setState({
          rangeOption:tt
        })
      }else{
        message.error(res.msg);
      }
    })
  }

  getList1 = async(obj) => {
    this.setState({
      loading1:true,
    })
    API.POST('/znd/v1/contract/book/completed',{searchName:this.state.searchName1,approvalType:2,type:this.state.type1,pageNum:obj?obj:this.state.page1,pageSize:this.state.pageSize}).then((res)=>{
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
      title:'查看客户',
      columns:{},
      processId:obj.processId
    })
    this.getDetail(obj.customerNo,obj.type);
    this.$WorkFlowRd2.getList(obj.processId);
  }

  show1=(obj)=>{
    this.setState({
      isShow:2,
      title:'查看客户',
      columns:{}
    })
    this.$WorkFlowRd2.getList(obj.processId);
    this.getDetail(obj.customerNo);
  }

  verify=(obj)=>{
    this.setState({
      isShow:3,
      title:'审批客户',
      columns:{},
      processId:obj.processId,
      rowData:obj
    })
    this.$WorkflowVerify.getWorkflowData(obj);
    this.$WorkFlowRd1.getList(obj.processId);
    this.getDetail(obj.customerNo);
  }

  getDetail= async(customerNo)=>{
    API.GET('/znd/v1/customer/apply/view',{customerNo:customerNo}).then((res)=>{
      if(res.code === '000000'){
        let datas =res.data;
        this.setState({
          columns:datas
        })
    }else{
        message.error(res.msg);
        this.setState({
        loading:false,
        })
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

  resets =()=>{
    this.setState({
      type:'',
      searchName:''
    })
    setTimeout(()=>{
            this.getList();
        },0);
  }

  resets1 =()=>{
    this.setState({
      type1:'',
      searchName1:''
    })
    setTimeout(()=>{
            this.getList1();
        },0);
  }

  showRecord=(flag)=>{
    this.setState({
      title:'修订记录',
      isShow:4,
      flag:flag
    })
  }

  showDetail=(processId)=>{
    this.setState({
      isModalVisible:true,
      processId:processId
    })
      this.$WorkFlowRd.getList(processId);
  }
  hdCancel =()=>{
    this.setState({
      isModalVisible:false
    })
  }

  changeBlock =(j)=>{
    let pp =this.state.columns.recordViewWrappers;
    pp[j].flag =!pp[j].flag;
    this.setState({
      rdList:pp
    })
  }

    //新增
    addNew=()=>{
      this.setState({
        isModalVisible:true,
        title:'新增合同台账'
      })
    }


  closes =()=>{
    if(this.state.flag){
      this.setState({
          isShow:2,
          title:'查看'
      })
    }else{
      this.setState({
          isShow:3,

          title:'审批客户'
      })
    }
  }
  cancelModal = record =>{
      this.setState({
          isShow:1,
      })
  }
  submitVerify = async () =>{
      const verifyData = await this.$WorkflowVerify.submitForm();
      verifyData.applyId = this.state.rowData.id;
  API.POST(`/znd/v1/customer/batch/approval/handle`,verifyData).then(res=>{
          if(res.code=='000000'){
              this.getList();
              this.setState({
                  isShow:1,
                  page:1,
              })
    }else{
      message.error(res.msg)
    }
  })
  }

	render(){

   
    const qq =[]
    qq.push(
      <Row >
        <div className="bbt">
              <Form.Item  label="customerNo"  name="customerNo"  style={{display:'none'}}><Input /></Form.Item>
              <Form.Item  label="标题"className="labelWidth"   name="title">
                <Input onChange={this.changeName} placeholder="发起人/项目名称-发起日年月日"/>
              </Form.Item>
              <Form.Item  label="发起人"   className="labelWidth" >
              <div className="contents">{JSON.parse(window.localStorage.getItem('user')).name}</div>
              </Form.Item>
          </div>
          <div className="bbt">
              <Form.Item  label="发起部门"className="labelWidth"   >
                  <div className="contents">{JSON.parse(window.localStorage.getItem('user')).deptName}</div>
              </Form.Item>
              <Form.Item  label="发起单位"   className="labelWidth" >
                 <div className="contents">{JSON.parse(window.localStorage.getItem('user')).companyName}</div>
              </Form.Item>
          </div>
          <div className="bbt">
              <Form.Item  label="项目名称" name="title"  className="labelWidth" >
                 <Input onChange={this.changeName} placeholder="请输入"/> 
              </Form.Item>
          </div>
          <div className="ppt">
              <Form.Item  label="我方单位"className="labelWidth"  >
                  <Input onChange={this.changeName}/> 
              </Form.Item>
          </div>
          <div className="ppt">
              <Form.Item  label="对方单位"className="labelWidth"  >
                <Input onChange={this.changeName}/> <span className="tip">未搜索到单位名称，请前往客户管理新增（若为我方单位，请联系企管法务部新增）</span>
              </Form.Item>
          </div>
          <div className="bbt">
              <Form.Item  label="金额"className="labelWidth"  name="amount"  rules={[{required: true,message: '请输入金额',},]}>
                 <Input onChange={this.changeName}/> 
              </Form.Item>
              <Form.Item  label="合同期限"   className="labelWidth" name="termNum"  rules={[{required: true,message: '请输入合同期限',},]}>
                 <Input onChange={this.changeName}/> 
              </Form.Item>
          </div>
          <div className="bbt">
              <Form.Item  label="合同签订日期"className="labelWidth"  name="signTime">
                   <DatePicker placeholder="签订日期" format="YYYY-MM-DD"/>
              </Form.Item>
              <Form.Item  label="合同附件"   className="labelWidth pp" name="contractFile"  rules={[{required: true,message: '请选择合同类别',},]}>
                   <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={this.fileChange}>
                      <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                  </Upload>
              </Form.Item>
          </div>
          <div className="bbts">
              <Form.Item  label="申请说明"   name="processRemark">
                  <TextArea autoSize={{ minRows: 5, maxRows: 10 }} className='remarks' placeholder="请输入申请说明" style={{width:'100%',borderRadius:'4px'}} maxLength={500} showCount   rules={[{required: true,message: '请输入申请说明',},]}/>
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
          <Tabs defaultActiveKey="0"  className="common_tab_card">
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
                         <Select  value={this.state.type} onChange={this.handleselect} >
                           <Select.Option  value="">全部</Select.Option>
                           <Select.Option  value="COMPANY">企业</Select.Option>
                           <Select.Option  value="PERSON">个人</Select.Option>
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Button type="primary" className={`goldBtn`} onClick={() =>this.getList(1)}>查询</Button>
                     <Button type="primary" className={`defaultBtn`} onClick={() =>this.resets()}>重置</Button>
                 </Col>
                 <Col style={{marginLeft:'auto'}}>
                     <Button type="primary" className={`goldBtn`} onClick={() =>this.addNew()}>新增</Button>
                 </Col>
             </Form>
           </Card>
              <Row className="DeptList" style={{margin:'0 20px 20px'}}>
     						<Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
                   <Table  rowKey={e => e.id}  scroll={{ x: 1500,}}  columns={this.state.list} dataSource={this.state.data}  pagination={paginationProps}/>
     						</Spin>
     				</Row>
           </TabPane>
           <TabPane tab="已履行" key="2">

             <Card bordered={false} hoverable={false} className="common_cardStyle noHover">
             <Form layout="inline"  className={styles.filterForm}>
                 <Col>
                     <Form.Item >
                         <Input placeholder="请输入客户名称/证件号查询" value={this.state.searchName1} onChange={this.handleChange1}   />
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="客户类型："  >
                         <Select value={this.state.type1} onChange={this.handleselect1}>
                           <Select.Option  value="">全部</Select.Option>
                           <Select.Option  value="COMPANY">企业</Select.Option>
                           <Select.Option  value="PERSON">个人</Select.Option>
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Button type="primary" className={`goldBtn`} onClick={() =>this.getList1(1)}>查询</Button>
                     <Button type="primary" className={`defaultBtn` } onClick={() =>this.resets1()}>重置</Button>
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
         <CrmTrans column={this.state.columns}/>
         <Col span={24} ><Button className="goldBorderBtn"  onClick={()=>this.showRecord(true)}>修订记录</Button></Col>
         <div className={styles.titles} style={{marginTop:20}}>审批记录</div>
         <Col span={24} ><WorkFlowRd onRef={ref => this.$WorkFlowRd2=ref}/></Col>
         <Col style={{textAlign:'center',margin:'40px'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>关闭</Button></Col>

       </div>


      <div className={`${styles.addOredit} ${this.state.isShow==3?styles.is_show:styles.is_hide}`}>
        <div className={styles.titles}>{this.state.title}</div>
        <CrmTrans column={this.state.columns}/>
        <Col span={24} ><Button className="goldBorderBtn"  onClick={()=>this.showRecord(false)}>修订记录</Button></Col>
        <div className={`${styles.titles} ${this.state.title=="查看客户"?styles.is_hide:styles.is_show}`} style={{marginTop:'40px'}}>审批节点名称</div>
        <WorkflowVerify rowData={this.state.rowData} onRef={ref => this.$WorkflowVerify=ref}/>
          <div style={{textAlign:'center'}}>
              <Button className="defaultBtn" onClick={this.cancelModal}>取 消</Button>
              <Button className="goldBtn" onClick={this.submitVerify}>确 认</Button>
          </div>
          <div className={styles.titles} style={{marginTop:20}}>审批记录</div>
          <Col span={24} ><WorkFlowRd onRef={ref => this.$WorkFlowRd1=ref}/></Col>
      </div>


      <Modal title={this.state.title} forceRender width={960} visible={this.state.isModalVisible} className="rootBox" onCancel={this.hdCancel} footer={null}>
          <Form   ref={this.formRef} className="common_formStyle accountForm boxs" onFinish={this.onFinish} >
              {qq}
              <Col span={24} className={styles.btns} >
                    <Button className="defaultBtn" onClick={()=>{this.setState({isModalVisible:false})}}>取消</Button>
                    <Button className="goldBtn" onClick={this.onFinish}>保存</Button>
              </Col>  
          </Form>
      </Modal>
     </div>
		)
  }
}

export default withRouter(TransferCrmVerify)
