import React, {Component} from 'react'
import {Row, Col,Tabs,Table,Card,message, Spin, Button, Popconfirm, Modal, Form, Input,Space,Pagination,Select} from 'antd';
import {observer} from 'mobx-react'
import {CaretDownOutlined,CaretUpOutlined} from '@ant-design/icons';
import * as API from '../../api/index'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
import '@assets/css/crmVerify.scss'
import CrmShow from '@/components/crm/crmShow.jsx'
import WorkFlowRd from '@/components/workFlow/workFlowRecord.jsx'
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx'
const layout = {
  labelCol: {
    span: 7,
  },
  wrapperCol: {
    span: 12,
  },
};
const { TabPane } = Tabs;
class CrmVerify extends Component {
  formRef = React.createRef();
      state={
        visibles:false,
        list: [
          {
            title: '客户编号',
            dataIndex: 'customerNo',
            key: 'customerNo',
            width:190
          },
          {
            title: '客户名称',
            dataIndex: 'name',
            key: 'name',
            width:200,
          },
          {
            title: '证件类型',
            width:150,
            render:(text,record) =>(<div>{record.type=='PERSON'?'身份证号':'社会信用代码'}</div>)
          },
          {
            title: '证件号',
            dataIndex: 'certNumber',
            key: 'certNumber',
            width:180,
          },
          {
            title: '客户类型',
            dataIndex: 'type',
            width:120,
            key: 'type',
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
            width:120,
              fixed: 'right',
            render: (text, record) => {
              return (
                <Space size="middle">
                    <Col> <a className="goldLink" onClick={()=>this.Verify(record)}>审批</a></Col>
                    <Col><a className="goldLink" onClick={()=>this.show(record)}>查看</a></Col>
                </Space>
              )
            },
          },
        ],
        list1: [
          {
            title: '客户编号',
            dataIndex: 'customerNo',
            key: 'customerNo',
            width:190
          },
          {
            title: '客户名称',
            dataIndex: 'name',
            key: 'name',
            width:200,
          },
          {
            title: '证件类型',
            width:150,
            render:(text,record) =>(<div>{record.type=='PERSON'?'身份证号':'社会信用代码'}</div>)
          },
          {
            title: '证件号',
            dataIndex: 'certNumber',
            key: 'certNumber',
            width:180,
          },
          {
            title: '客户类型',
            dataIndex: 'type',
            width:120,
            key: 'type',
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
            width:120,
              fixed: 'right',
            render: (text, record) => {
              return (
                <Space size="middle">
                    <Col><a className="goldLink" onClick={()=>this.show1(record)}>查看</a></Col>
                </Space>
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
        pageSize1:10,
        total1:1,
        disableds:false,
        columns:{},
        workFlow:{},
        isShow:1,
        isModalVisible:false,
        typeOption:[
          {label:'全部',value:''},
          {label:'草稿',value:0},
          {label:'审批中',value:1},
          {label:'启用',value:2},
          {label:'失败',value:3},
        ],
        flag:false
      }
  	componentWillMount(){
  		this.getList();
      this.getList1();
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


	getList = async() => {
    this.setState({
      loading:true,
    })
    API.POST('/znd/v1/customer/approval/list',{searchName:this.state.searchName,approvalType:1,type:this.state.type,pageNum:this.state.page,pageSize:10}).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        this.setState({
          data:res.data.list||[],
          loading:false,
          total:res.data.totalCount
        })
      }else{
        this.setState({
          loading:false,
        })
        message.error(res.msg);
      }
    })
	}

  getList1 = async() => {
    let fieldsValue;
    this.setState({
      loading1:true,
    })
    API.POST('/znd/v1/customer/approval/list',{searchName:this.state.searchName1,approvalType:2,type:this.state.type1,pageNum:this.state.page1,pageSize:10}).then((res)=>{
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
      columns:{}
    })
    this.getDetail(obj.customerNo,obj.type);
  }

  show1=(obj)=>{
    this.setState({
      isShow:2,
      title:'查看客户',
      columns:{}
    })
    this.getDetailAl(obj.customerNo,obj.type);
  }

  verify=(obj)=>{
    this.setState({
      isShow:3,
      title:'审批客户',
      columns:{}
    })
    this.getDetail(obj.customerNo,obj.type);
    this.getWorkFlow(obj.processId);
  }

  getDetail= async(customerNo,type)=>{
    API.GET('/znd/v1/customer/apply/view',{customerNo:customerNo}).then((res)=>{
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

  getDetailAl= async(customerNo,type)=>{
    API.GET('/znd/v1/customer/view',{customerNo:customerNo}).then((res)=>{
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
      page:pagination.page
    });
		this.getList();
  }

  pageChange1 =  (pagination, filters, sorter) =>{
    this.setState({
      page1:pagination.page
    });
    this.getList1();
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
      type:-1,
      searchName:''
    })
  }

  resets1 =()=>{
    this.setState({
      type1:-1,
      searchName1:''
    })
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


  Verify = record => {
      this.$WorkflowVerify.getWorkflowData(record);
      this.setState({
          rowData:record,
          isShow:3,
          title:'审批'
      })
  }

  cancelModal = record =>{
      this.setState({
          isShow:1,
      })
  }
  submitVerify = async () =>{
      const verifyData = await this.$WorkflowVerify.submitForm();
      verifyData.applyId = this.state.rowData.id;
  API.POST(`/${API.ApiPath}/v1/customer/approval/handle`,verifyData).then(res=>{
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

    //记录
    let recordList =[];
    if(this.state.columns.recordViewWrappers){
      this.state.columns.recordViewWrappers.map((items,j) =>recordList.push(
        <table className={styles.tableStyle} key={j}>
          <tbody>
           <tr>
               <td className={styles.oddNum} onClick={()=>this.changeBlock(j)}>修订人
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
               <td><a className={styles.shows}  onClick={()=>this.showDetail(items.processId)}>查看</a></td>
           </tr>
          </tbody>
          <tfoot className={`${items.flag?'':styles.is_hide}`}>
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
          </tfoot>
        </table>
      ))
    }



    let pp=[];
    this.state.typeOption.map((item,index)=> pp.push(<Select.Option value={item.value} key={index}>{item.label}</Select.Option>));
		return (
			<div className={`${styles.applyList}`}>
        <div  className={`${styles.card_container} ${this.state.isShow==1?styles.is_show:styles.is_hide}`}>
        <Tabs type="card" className="card">
           <TabPane tab="未审批" key="1">
             <Card bordered={false} hoverable={true} className="common_cardStyle">
             <Form layout="inline" className={styles.filterForm}>
                 <Col>
                     <Form.Item   >
                         <Input placeholder="请输入工作流名称查询" value={this.state.searchName} onChange={this.handleChange}  />
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="客户类型" >
                         <Select  value={this.state.type} onChange={this.handleselect} >
                             {pp}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Button type="primary" className={`${styles.tt} goldBtn`} onClick={() =>this.getList()}>查询</Button>
                     <Button type="primary" className={`${styles.tt} defaultBtn`} onClick={() =>this.resets()}>重置</Button>
                 </Col>
             </Form>
           </Card>
             <Row className="DeptList" style={{margin:20}}>
     						<Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
                   <Table  rowKey={e => e.id}  scroll={{ x: 1500,}}  columns={this.state.list} dataSource={this.state.data} onChange={this.pageChange}  pagination={{ ...this.state.page}}/>
     						</Spin>
     				</Row>
           </TabPane>
           <TabPane tab="已审批" key="2">
             <Card bordered={false} hoverable={true} className="common_cardStyle">
             <Form layout="inline"  className={styles.filterForm}>
                 <Col>
                     <Form.Item >
                         <Input placeholder="请输入工作流名称查询" value={this.state.searchName1} onChange={this.handleChange1}   />
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="客户类型："  >
                         <Select value={this.state.type1} onChange={this.handleselect1}>
                             {pp}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Button type="primary" className={`${styles.tt} goldBtn`} onClick={() =>this.getList()}>查询</Button>
                     <Button type="primary" className={`${styles.tt} defaultBtn` } onClick={() =>this.resets1()}>重置</Button>
                 </Col>
             </Form>
           </Card>
             <Row className="DeptList" style={{margin:20}}>
                <Spin  spinning={this.state.loading1} size="large" tip="努力加载中...">
                   <Table  rowKey={e => e.id}  scroll={{ x: 1500,}}  columns={this.state.list1} dataSource={this.state.data1} onChange={this.pageChange1}  pagination={{ ...this.state.page1}}/>
                </Spin>
            </Row>
           </TabPane>
         </Tabs>
       </div>

       <div className={`${styles.addOredit} ${this.state.isShow==2?styles.is_show:styles.is_hide}`}>
         <div className={styles.titles}>{this.state.title}</div>
         <CrmShow column={this.state.columns}/>
         <Col span={24} ><Button className="goldBorderBtn"  onClick={()=>this.showRecord(true)}>修订记录</Button></Col>
         <Col style={{textAlign:'center',margin:'40px'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>关闭</Button></Col>

       </div>


      <div className={`${styles.addOredit} ${this.state.isShow==3?styles.is_show:styles.is_hide}`}>
        <div className={styles.titles}>{this.state.title}</div>
        <CrmShow column={this.state.columns}/>
        <Col span={24} ><Button className="goldBorderBtn"  onClick={()=>this.showRecord(false)}>修订记录</Button></Col>
        <div className={`${styles.titles} ${this.state.title=="查看客户"?styles.is_hide:styles.is_show}`} style={{marginTop:'40px'}}>审批节点名称</div>
        <WorkflowVerify rowData={this.state.rowData} onRef={ref => this.$WorkflowVerify=ref}/>
          <div style={{textAlign:'center'}}>
              <Button className="defaultBtn" onClick={this.cancelModal}>取 消</Button>
              <Button className="goldBtn" onClick={this.submitVerify}>确 认</Button>
          </div>
      </div>

      <div className={`${styles.addOredit} ${this.state.isShow==4?styles.is_show:styles.is_hide}`}>
        <div className={styles.titles}>{this.state.title}</div>
        {recordList}
        <Col style={{textAlign:'center',margin:'40px'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>关闭</Button></Col>
      </div>
      <Modal title="审批记录" width={960} visible={this.state.isModalVisible}  onCancel={this.hdCancel}>
        <WorkFlowRd processId={this.state.processId}/>
      </Modal>
     </div>
		)
  }
}

export default CrmVerify
