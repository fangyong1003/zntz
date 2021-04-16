  import React, {Component} from 'react'
import {Row, Col,Tabs,Table,Card,message, Spin, Button, Modal, Form, Input,Select,Tag} from 'antd';
import {CaretDownOutlined,CaretUpOutlined} from '@ant-design/icons';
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
class ContractApply extends Component {
  formRef = React.createRef();
  
      state={
        visibles:false,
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
            dataIndex: 'contractStatusName',
            key: 'contractStatusName',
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
                      ishasBtn(this.props.location.state,'编辑')?<Col> <a className="goldLink" onClick={()=>this.verify(record)}>编辑</a></Col>:''
                    }
                    {
                      ishasBtn(this.props.location.state,'查看')?<Col><a className="goldLink" onClick={()=>this.show(record)}>查看</a></Col>:''
                    }
                    {
                      ishasBtn(this.props.location.state,'移交原件')?<Col><a className="goldLink" onClick={()=>this.tranfer(record)}>移交原件</a></Col>:''
                    }
                </>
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
            dataIndex: 'contractStatusName',
            key: 'contractStatusName',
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
                    {
                      ishasBtn(this.props.location.state,'移交原件')?<Col><a className="goldLink" onClick={()=>this.tranfer(record)}>移交原件</a></Col>:''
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
        range:'',
        range1:'',
        rangeOption:[],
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
        flag:false
      }
  	componentWillMount(){
  		this.getList();
      this.getList1();
      this.getType();
      this.getRange();
  	}

    getType=()=>{
      API.GET('/znd/v1/contract/customerType').then((res)=>{
        console.log(res);
        if(res.code === '000000'){

          let tt =[];
          for (var key in res.data) {
            tt.push({'key':key,'value': res.data[key]});
          }
          tt.push({'key':'','value': '全部'})

          this.setState({
            typeOption:tt
          })
        }else{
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
          tt.push({'key':'','value': '全部'})
          this.setState({
            rangeOption:tt
          })
        }else{
          message.error(res.msg);
        }
      })
    }

    getQuery=()=>{
      API.GET('znd/v1/contract/queryByRelatedInfo').then((res)=>{
        console.log(res);
        if(res.code === '000000'){
          let tt =[];
          for (var key in res.data) {
              tt.push({'key':key,'value': res.data[key]});
          }
          tt.push({'key':'','value': '全部'})
          this.setState({
            rangeOption:tt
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
      title:'查看客户',
      columns:{},
      processId:obj.processId
    })
    this.getDetail(obj.customerNo,obj.type);
    this.$WorkFlowRd2.getList(obj.processId);
  }

  tranfer=(obj)=>{
    //移交原件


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



  hdCancel =()=>{
    this.setState({
      isModalVisible:false
    })
  }






  //新增
  addNew=()=>{
    this.setState({
      isModalVisible:true,
      title:'合同评审单'
    })
  }


  //编辑
  edit=(obj)=>{
    this.setState({
      isModalVisible:true,
      title:'合同评审单'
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

      const types=[];
      if(this.state.typeOption.length>0){
        this.state.typeOption.map((items,j) =>types.push(
          <Select.Option key={j} value={items.key}>{items.value}</Select.Option>
        ))
      }


      const ranges=[];
      if( this.state.rangeOption.length>0){
        this.state.rangeOption.map((items,j) =>ranges.push(
          <Select.Option key={j} value={items.key}>{items.value}</Select.Option>
        ))
      }


      const qq =[]
      qq.push(
        <Row >
          <div className="bbt">
                <Form.Item  label="customerNo"  name="customerNo"  style={{display:'none'}}><Input /></Form.Item>
                <Form.Item  label="标题"className="labelWidth"   name="name">
                  <Input onChange={this.changeName}/>
                </Form.Item>
                <Form.Item  label="发起人"   className="labelWidth" >
                <div className="contents"></div>
                </Form.Item>
            </div>
            <div className="bbt">
                <Form.Item  label="发起部门"className="labelWidth"   >
                    <div className="contents"></div>
                </Form.Item>
                <Form.Item  label="发起单位"   className="labelWidth" >
                   <div className="contents"></div>
                </Form.Item>
            </div>
            <div className="bbt">
                <Form.Item  label="关联信息"className="labelWidth"  name="name" rules={[{required: true,message: '请选择关联信息',},]}>
                  <Select disabled={this.state.idis} className={styles.selrt} onChange={this.onGenderChange}>
                        <Select.Option  value="COMPANY">企业</Select.Option>
                        <Select.Option  value="PERSON">个人</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item  label="项目名称"   className="labelWidth" >
                   <Input onChange={this.changeName}/> 
                </Form.Item>
            </div>
            <div className="bbt">
                <Form.Item  label="项目范围"className="labelWidth" name="name"  rules={[{required: true,message: '请选择项目范围',},]}>
                     <Select disabled={this.state.idis} className={styles.selrt} onChange={this.onGenderChange}>
                        {ranges}
                  </Select>
                </Form.Item>
                <Form.Item  label="合同类别"   className="labelWidth" name="name"  rules={[{required: true,message: '请选择合同类别',},]}>
                   <Select disabled={this.state.idis} className={styles.selrt} onChange={this.onGenderChange}>
                        {types}
                  </Select>           
                </Form.Item>
            </div>
            <div className="ppt">
                <Form.Item  label="我方单位"className="labelWidth"  >
                    <Input onChange={this.changeName}/> 
                </Form.Item>
                <div className="tagbox"> <Tag>Tag 1</Tag></div>
            </div>
            <div className="ppt">
                <Form.Item  label="对方单位"className="labelWidth"  >
                  <Input onChange={this.changeName}/> 
                </Form.Item>
                <div className="tagbox"> <Tag>Tag 1</Tag></div>
            </div>
            <div className="bbt">
                <Form.Item  label="金额"className="labelWidth"  name="name"  rules={[{required: true,message: '请选择合同类别',},]}>
                   <Input onChange={this.changeName}/> 
                </Form.Item>
                <Form.Item  label="合同期限"   className="labelWidth" name="name"  rules={[{required: true,message: '请选择合同类别',},]}>
                   <Input onChange={this.changeName}/> 
                </Form.Item>
            </div>
            <div className="bbt">
                <Form.Item  label="合同签订日期"className="labelWidth"  >
                    
                </Form.Item>
                <Form.Item  label="合同附件"   className="labelWidth" name="name"  rules={[{required: true,message: '请选择合同类别',},]}>
                <Input onChange={this.changeName}/> 
                </Form.Item>
            </div>
            <div className="bbt">
                <Form.Item  label="申请说明"className="labelWidth"  >
                </Form.Item>
            </div>
        </Row>
      )



		return (
			<div className={`${styles.applyList}`}>
        <div  className={`${styles.card_container} ${this.state.isShow==1?styles.is_show:styles.is_hide}`}>
          <Tabs defaultActiveKey="0"  className="common_tab_card">
           <TabPane tab="审批中" key="1">

             <Card bordered={false} hoverable={false} className="common_cardStyle noHover">
             <Form layout="inline" className={styles.filterForm}>
                 <Col>
                     <Form.Item   >
                         <Input placeholder="请输入编号/对方单位查询" value={this.state.searchName} onChange={this.handleChange}  />
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="项目范围" >
                         <Select  value={this.state.type} style={{width:'150px'}} onChange={this.handleselect} placeholder="请选择">
                            {ranges}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="合同类别" >
                         <Select  value={this.state.range} style={{width:'150px'}} onChange={this.handleselectr} placeholder="请选择">
                            {types}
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
           <TabPane tab="已结束" key="2">
             <Card bordered={false} hoverable={false} className="common_cardStyle noHover">
             <Form layout="inline"  className={styles.filterForm}>
                 <Col>
                     <Form.Item >
                         <Input placeholder="请输入客户名称/证件号查询" value={this.state.searchName1} onChange={this.handleChange1}   />
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="项目范围" >
                         <Select  value={this.state.type1} style={{width:'150px'}} onChange={this.handleselect1} placeholder="请选择">
                            {ranges}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="合同类别" >
                         <Select  value={this.state.range1} style={{width:'150px'}} onChange={this.handleselect1r} placeholder="请选择">
                            {types}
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

         <Col style={{textAlign:'center',margin:'40px'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>关闭</Button></Col>
       </div>




      <Modal title={this.state.title} forceRender width={960} visible={this.state.isModalVisible} className="rootBox" onCancel={this.hdCancel} footer={null}>
          <Form   ref={this.formRef} className="common_formStyle accountForm boxs" onFinish={this.onFinish} >
              {qq}
            </Form>
      </Modal>
     </div>
		)
  }
}

export default withRouter(ContractApply)
