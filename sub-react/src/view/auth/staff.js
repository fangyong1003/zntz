import React, {Component} from 'react'
import {Row, Col,Card,Table, message, Spin, Button, Popconfirm,Tooltip, Modal, Form, Input,Space,Pagination,Select,DatePicker,Popover} from 'antd';
import {observer} from 'mobx-react'
import './dept.scss'
import { withRouter } from 'react-router-dom'
import * as API from '../../api/index'
import 'moment/locale/zh-cn';
import moment from 'moment';
import { dateTime,tableStyleFun } from '@public/'
import '@assets/css/public.scss'
import '@assets/css/crmapply.scss'
import locale from 'antd/es/date-picker/locale/zh_CN';
import {ishasBtn} from '@/utils/verifyBtn.jsx'
const layout = {
  labelCol: {
    span: 7,
  },
  wrapperCol: {
    span: 12,
  },
};
class Staff extends Component {
  formRef = React.createRef();
      state={
        visibles:false,
        list: [
          {
            title: '编号',
            dataIndex: 'id',
            key: 'id',
            width:80
          },
          {
            title: '姓名',
            dataIndex: 'name',
            key: 'name',
              width:180
          },
          {
            title: '手机号',
            dataIndex: 'mobile',
            key: 'mobile',
              width:150
          },
          {
            title: '邮箱',
            dataIndex: 'email',
            key: 'email',
              width:150
          },
          {
            title: '公司名称',
            dataIndex: 'companyName',
            key: 'companyName',
              width:180
          },
          {
            title: '岗位名称',
            dataIndex: 'roleNames',
            key: 'roleNames',
              width:150,
              render:value=> <div  className="ellipsis"><Tooltip placement="topLeft" title={value}>{value}</Tooltip></div>,
          },
          {
            title: '部门',
            dataIndex: 'deptName',
            key: 'deptName',
              width:150
          },
          {
            title: '更新时间',
            dataIndex: 'updateTime',
            key: 'updateTime',
            width:180
          },
          {
            title: '状态',
            dataIndex: 'statusStr',
            key: 'statusStr',
            width:80
          },
          {
            title: '操作',
            key: 'action',
            fixed: 'right',
            width:120,
            render: (text, record) => {
              const content = (
                <div >
                  {record.status=='0'?
                    <Popconfirm
                       title="请确认是否禁用该员工！"
                       onConfirm={() => this.sets(false,record.id)}
                       okText="确定"
                       cancelText="否"
                     >
                      {ishasBtn(this.props.location.state,'禁用')? <a className="goldLink">禁用</a>:''}
                     </Popconfirm>
                     :
                     <Popconfirm
                        title="请确认是否启用该员工！"
                        onConfirm={() => this.sets(true,record.id)}
                        okText="确定"
                        cancelText="否"
                      >
                        {ishasBtn(this.props.location.state,'启用')? <a className="goldLink">启用</a>:''}
                      </Popconfirm>
                  }
                  <div>
                      {ishasBtn(this.props.location.state,'删除')?<Popconfirm
                         title="请确认是否删除该员工！"
                         onConfirm={() => this.delt(record.id)}
                         okText="确定"
                         cancelText="否"
                       >
                        <a className="goldLink">删除</a>
                       </Popconfirm>:''}
                  </div>
                    {ishasBtn(this.props.location.state,'重置密码')?<div>
                      {
                        record.status=='0'?<a className="goldLink" onClick={()=>this.resetPass(record.id)}>重置密码</a>:''
                      }
                    </div>:''
                    }
                </div>
              );

              return (
                <Space size="middle">
                      {
                        ishasBtn(this.props.location.state,'编辑')?<a className="goldLink" onClick={()=>this.addItem(2,record)}>编辑</a>:''
                      }
                       <Popover  placement="bottom" content={content}  trigger="hover">
                         <a className="goldLink">更多</a>
                       </Popover>
                </Space>
              )
            },
          },
        ],
        title:'新增',
        loading:false,
        confirmLoading:false,
        detailValue:'',
        visible:false,
        data:[],
        nameOrPhoneNum:'',
        page:1,
        pageSize:10,
        total:1,
        deptOption:[],
        perOption:[],
      }
	componentWillMount(){
		this.getList();
    this.getDept();
    this.getRole();
    console.log(this);
	}

	addItem = (type,record) => {
		if(type===1){
			this.setState({
				visible: true,
				title:'新增',
		  });
      this.formRef.current.resetFields();
		}else if(type===2){
			this.setState({
				visible: true,
				title:'编辑',
		  });
        this.formRef.current.resetFields();
        this.formRef.current.setFieldsValue({
            id:record.id,
            name:record.name,
            deptId:record.deptId,
            userNo:record.userNo,
            email:record.email,
            mobile:record.mobile,
            roleIdStrings:record.roleIdStrings.split(','),
            entryTime:record.entryTime ? moment(record.entryTime) : null
          });
		}
	}

  sets =(status,id) =>{
    API.GET('/sys/v1/operator/enable',{operatorId:id,enable:status}).then((res)=>{
      if(res.code === '000000'){
        this.getList();
      }else{
        message.error(res.msg);
      }
    })
  }

  delt =(id) =>{
    API.GET('/sys/v1/operator/delete',{id:id}).then((res)=>{
      if(res.code === '000000'){
        this.getList();
      }else{
        message.error(res.msg);
      }
    })
  }

  resetPass = (id)=>{
    API.GET('/sys/v1/operator/reset/pwd',{id:id}).then((res)=>{
      if(res.code === '000000'){
        this.getList();
      }else{
        message.error(res.msg);
      }
    })
  }

	getList = (page) => {
    this.setState({
      loading:true,
    })
    API.POST('/sys/v1/operator/list',{nameOrPhoneNum:this.state.nameOrPhoneNum,pageNum:this.state.page,pageSize:10}).then((res)=>{
      if(res.code === '000000'){
        this.setState({
          data:res.data.list||[],
          loading:false,
          total:res.data.total
        })
      }else{
        message.error(res.msg);
      }
    })
	}

  getDept = () => {
    API.POST('/sys/v1/dept/list',{status:-1,searchName:'',pageNum:1,pageSize:30}).then((res)=>{
      if(res.code === '000000'){
        this.setState({
          deptOption:res.data.list||[],
        })
      }else{
        message.error(res.msg);
      }
    })
  }

  getRole = () => {
    API.POST('/sys/v1/role/list',{status:0,pageNum:1,pageSize:30}).then((res)=>{
      if(res.code === '000000'){
        this.setState({
          perOption:res.data.list||[],
        })
      }else{
        message.error(res.msg);
      }
    })
  }

  setVals =(e)=>{
    this.setState({
        nameOrPhoneNum:e.target.value
    })
  }

  pageChange =  (pagination) =>{
    this.setState({
      page:pagination
    })
    setTimeout(()=>{
          	this.getList();
        },0);

  }
  handleCancel =()=>{
    this.setState({
      visible:false
    })
  }

  onFinish = async(values) => {
		 const fieldsValue = await this.formRef.current.validateFields();
     fieldsValue.roleIdStrings = fieldsValue.roleIdStrings.join(',');
     fieldsValue.entryTime = moment(fieldsValue.entryTime).format('YYYY-MM-DD');
     this.setState({
           confirmLoading:true
     });
     if(this.state.title=="新增"){
       API.POST('/sys/v1/operator/add',fieldsValue).then((res)=>{
        if(res.code === '000000'){
          this.setState({
            visible:false,
            confirmLoading:false
          })
          message.success('操作成功！');
          this.getList();
        }else{
          message.error(res.msg);
          this.setState({
                confirmLoading:false
          });
        }
      })
     }else{
       API.POST('/sys/v1/operator/edit',fieldsValue).then((res)=>{
        if(res.code === '000000'){
          this.setState({
            visible:false,
            confirmLoading:false
          })
          message.success('操作成功！');
          this.getList();
        }else{
          message.error(res.msg);
          this.setState({
                confirmLoading:false
          });
        }
      })

     }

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
      let stageList = [];
      let stageList1 = [];
      if ( this.state.deptOption &&  this.state.deptOption.length > 0) {
              this.state.deptOption.map((item, index) => (
                 stageList.push(
                   	<Select.Option  value={item.id} key={index}>{item.name}</Select.Option>
                 )
               )
             )
        }
     if ( this.state.perOption &&  this.state.perOption.length > 0) {
             this.state.perOption.map((item, i) => (
                stageList1.push(
                  	<Select.Option  value={item.id} key={i}>{item.name}</Select.Option>
                )
              )
            )
      }
		return (
			<div >
        <Modal
          title={this.state.title}
          forceRender
          className="moDalF4bg"
          visible={this.state.visible}
          onOk={this.onFinish}
          confirmLoading={this.state.confirmLoading}
          onCancel={this.handleCancel}
          maskClosable={false}
          footer={[
            <Button className="defaultBtn" onClick={this.handleCancel}>
              取消
            </Button>,
            <Button className="goldBtn" onClick={this.onFinish}>
              确定
            </Button>,
          ]}
          width={960}
        >
        <Form
            {...layout}
             ref={this.formRef}
             className="common_cardsStyle paddingR"
            onFinish={this.onFinish}
          >
          <Form.Item
            label="id"
            name="id"
            style={{display:'none'}}
          >
          <Input />
          </Form.Item>
  <div className='FromRow'>
              <Form.Item
                  label="姓名"
                    className="labelWidth"
                  name="name"
                  rules={[
                    {
                      required: true,
                      message: '请填写姓名',
                    },
                  ]}
                  >
                <Input />
              </Form.Item>

              <Form.Item
                  label="手机号"
                    className="labelWidth"
                  name="mobile"
                  rules={[
                    {
                      required: true,
                      message: '请填写手机号',
                    },
                  ]}
                  >
                <Input />
              </Form.Item>
        </div>
          <div className='FromRow'>
              <Form.Item
                  label="邮箱"
                    className="labelWidth"
                  name="email"
                  rules={[
                    {
                      required: true,
                      message: '请填写邮箱',
                    },
                  ]}
                  >
                  <Input />
              </Form.Item>

              <Form.Item
                  label="公司名称"
                    className="labelWidth"
                  >
                  浙农投资发展有限公司
              </Form.Item>
            </div>
              <div className='FromRow'>

              <Form.Item
                  label="部门名称"
                    className="labelWidth"
                  name="deptId"
                  rules={[
                    {
                      required: true,
                      message: '请填写部门名称',
                    },
                  ]}
                  >
                  <Select>
                    {stageList}
                  </Select>
              </Form.Item>

              <Form.Item
                  label="岗位名称"
                    className="labelWidth"
                  name="roleIdStrings"
                  rules={[
                    {
                      required: true,
                      message: '请填写岗位名称',
                    },
                  ]}
                  >
                  <Select  mode="multiple">
                    {stageList1}
                  </Select>
              </Form.Item>
            </div>
              <div className='FromRow'>

              <Form.Item
                  label="工号"
                    className="labelWidth"
                  name="userNo"
                  rules={[
                    {
                      required: true,
                      message: '请填写工号',
                    },
                  ]}
                  >
                  <Input />
              </Form.Item>

              <Form.Item
                  label="入职时间"
                  className="labelWidth timeInp"
                  name="entryTime"
                  rules={[
                    {
                      required: true,
                      message: '请填写入职时间',
                    },
                  ]}
                  >
                  <DatePicker locale={locale} style={{width:"100%"}}/>
              </Form.Item>
            </div>
          </Form>
        </Modal>
          <Card bordered={false}   className="common_cardStyle">
      			<Row  align="right">
                  <Col style={{width:'250px'}}>
                    <Input placeholder="请输入员工姓名/手机号进行查询"  onChange={(e)=>this.setVals(e)}/>
                  </Col>
                  <Col className="searchs"><Button className="goldBtn" onClick={() =>this.getList()}>查询</Button></Col>
      					  <div  className="adds"><Button className="goldBorderBtn" onClick={() =>this.addItem(1)}>新增</Button></div>
      			</Row>
          </Card>
				<Row className="DeptList" style={{margin:20}}>
						<Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
              <Table  rowKey={e => e.id}  scroll={{ x: 1500,}}  className="common_table"  rowClassName={(record, index) => tableStyleFun(index)} columns={this.state.list} dataSource={this.state.data}   pagination={paginationProps}/>
						</Spin>
				</Row>
			</div>
		)
  }
}
export default withRouter(Staff)
