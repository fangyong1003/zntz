import React, {Component} from 'react'
import {Row, Col,Tabs,Table,Card,message, Spin, Button, Popconfirm, Modal, Form, Input,Space,Pagination,Select} from 'antd';
import {observer} from 'mobx-react'
import * as API from '../../api/index'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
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
                    <Col> <a className="goldLink" onClick={()=>this.addItem(2,record)}>审批</a></Col>
                    <Col><a className="goldLink" onClick={()=>this.addItem(2,record)}>查看</a></Col>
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
        type:-1,
        type1:-1,
        page:1,
        pageSize:10,
        total:1,
        page1:1,
        pageSize1:10,
        total1:1,
        disableds:false,
        typeOption:[
          {label:'全部',value:-1},
          {label:'草稿',value:0},
          {label:'审批中',value:1},
          {label:'启用',value:2},
          {label:'失败',value:3},
        ],
      }
  	componentWillMount(){
  		this.getList();
      this.getList1();
  	}

  statusStr =(status)=>{
    switch (status) {
      case 0:
        return '草稿'
        break;
      case 1:
        return '审批中'
        break;
      case 2:
        return '启用'
        break;
      case 3:
        return '失败'
        break;
    }
  }

	addItem = (type,record) => {

	}
  sets =(obj,id) =>{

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

  }

  onFinish = async(values) => {


  }

	render(){
    let pp=[];
    this.state.typeOption.map((item,index)=> pp.push(<Select.Option value={item.value} key={index}>{item.label}</Select.Option>));
		return (
			<div className={`${styles.applyList}`}>
        <Modal
          title={this.state.title}
          forceRender
          visible={this.state.visible}
          onOk={this.onFinish}
          confirmLoading={this.state.confirmLoading}
          onCancel={this.handleCancel}
          okText="确认"
          maskClosable={false}
          cancelText="取消"
          width={540}
        >
        <Form
            {...layout}
             ref={this.formRef}
            onFinish={this.onFinish}
          >

          </Form>
        </Modal>
        <div  className={`${styles.card_container}`}>
        <Tabs type="card">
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
                     <Button type="primary" className={`${styles.tt} defaultBtn` } onClick={() =>this.resets()}>重置</Button>
                 </Col>
             </Form>
           </Card>
             <Row className="DeptList" style={{margin:20}}>
                <Spin  spinning={this.state.loading1} size="large" tip="努力加载中...">
                   <Table  rowKey={e => e.id}  scroll={{ x: 1500,}}  columns={this.state.list} dataSource={this.state.data1} onChange={this.pageChange1}  pagination={{ ...this.state.page1}}/>
                </Spin>
            </Row>
           </TabPane>
         </Tabs>
       </div>

			</div>
		)
  }
}

export default CrmVerify
