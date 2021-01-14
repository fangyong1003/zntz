import React, {Component} from 'react'
import {Row,Upload,Col, Table, message, Spin, Button, Popconfirm, Modal, Form, Input,Space,Pagination,Select} from 'antd';
import {observer} from 'mobx-react'
import { UploadOutlined } from '@ant-design/icons';
import * as API from '../../api/index'
import styles from '@assets/css/apply.module.scss';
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
      state={
        list: [
          {
            title: '客户编号',
            dataIndex: 'customerNo',
            key: 'customerNo',
            width:100
          },
          {
            title: '客户名称',
            dataIndex: 'name',
            key: 'name',
          },
          {
            title: '证件类型',
            render:(text,record) =>(<div>{record.type=='PERSON'?'身份证号':'社会信用代码'}</div>)
          },
          {
            title: '证件号',
            dataIndex: 'certNumber',
            key: 'certNumber',
          },
          {
            title: '客户类型',
            dataIndex: 'type',
            key: 'type',
            render:(text,record) =>(<div>{record.type=='PERSON'?'个人':'企业'}</div>)
          },
          {
            title: '联系人姓名',
            dataIndex: 'relatedName',
            key: 'relatedName',
            width:180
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
            render: (text, record) => {
              return (
                <Space size="middle">
                     <a onClick={()=>this.addItem(2,record)}>编辑</a>
                     <a onClick={()=>this.del(record.id)}>删除</a>
                     <a onClick={()=>this.show(record)}>查看</a>
                </Space>
              )
            },
          },
        ],
        title:'新增',
        loading:false,
        confirmLoading:false,
        data:[],
        status:'',
        page:1,
        pageSize:10,
        total:1,
        disableds:false,
        typeOption:[
          {label:'全部',value:-1},
          {label:'草稿',value:0},
          {label:'审批中',value:1},
          {label:'启用',value:2},
          {label:'失败',value:3},
        ],
        isShow:true, //true 显示列表 false显示操作
        type:'PERSON'
      }
  	componentWillMount(){
  		this.getList();
      console.log(styles);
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
    this.setState({
      isShow:false,
      title:type==1?'新增客户':'编辑客户'
    });



	}

  change =()=>{

  }

  del =(id) =>{

  }

  show =(obj) =>{


  }

	getList = async(e) => {
    let fieldsValue;
    if(this.formRef1.current){
      fieldsValue = await this.formRef1.current.validateFields();
    }
    this.setState({
      loading:true,
    })
    API.POST('/znd/v1/customer/apply/list',{...fieldsValue,pageNum:this.state.page,pageSize:10}).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        this.setState({
          data:res.data.list||[],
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
      isShow:true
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
      type:e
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

  onFinish = async(values) => {


  }

	render(){
    let pp=[];
    const paginationProps = {
         showSizeChanger: false,//设置每页显示数据条数
         showQuickJumper: false,
         showTotal: () => `共${this.state.total}条`,
         pageSize: this.state.pageSize,
         total: this.state.total,  //数据的总的条数
         onChange: (current) => this.pageChange(current), //点击当前页码
     }
    this.state.typeOption.map((item,index)=> pp.push(<Select.Option value={item.value} key={index}>{item.label}</Select.Option>));
		return (
			<div className={`${styles.applyList}`}>
        <div  className={`${styles.addOredit} ${this.state.isShow?styles.is_show:''}`}>
            <div className={styles.titles}>{this.state.title}</div>
            <Form
                {...layout}
                 ref={this.formRef}
                onFinish={this.onFinish}
              >
              <Row gutter={24} >
                  <Form.Item  label="id"  name="id"  style={{display:'none'}}><Input /></Form.Item>
                    <Col span={8} >
                      <Form.Item  label="客户名称"  name="name"
                          rules={[
                            {
                              required: true,
                              message: '请填写客户名称',
                            },
                          ]}
                          >
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col span={8} >
                      <Form.Item  label="客户类型"  name="type"
                          rules={[
                            {
                              required: true,
                              message: '请填写客户名称',
                            },
                          ]}
                          >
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
                      <Form.Item  label="证件号"  name="certNumber"
                          rules={[
                            {
                              required: true,
                              message: '请填写证件号',
                            },
                          ]}
                          >
                        <Input />
                      </Form.Item>
                    </Col>
                  <Col span={8} >
                      <Form.Item  label="手机号"  name="phoneNumber"
                          rules={[
                            {
                              required: true,
                              message: '请填写手机号',
                            },
                          ]}
                          >
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col span={8} >
                        <Form.Item  label="座机号"  name="seatNumber"
                            rules={[
                              {
                                required: true,
                                message: '请填写座机号',
                              },
                            ]}
                            >
                          <Input />
                        </Form.Item>
                      </Col>
                      <Col span={8} >
                          <Form.Item  label="变更依据"  >

                          </Form.Item>
                        </Col>
                        <Col span={8} >
                          <Form.Item  label="其他资料"  >

                          </Form.Item>
                        </Col>
                </Row>
                 <table className={styles.tableStyle}>
                   <tbody>
                     <tr>
                        <td >班级</td>
                    </tr>
                    <tr>
                        <td>一班</td>
                        <td>2012-5-10</td>
                        <td>标题1</td>
                    </tr>
                    <tr>
                        <td>二班</td>
                        <td>2012-5-20</td>
                        <td>标题2</td>
                    </tr>
                   </tbody>
                 </table>
                 <Button type="primary" onClick={()=>{this.setState({isShow:true})}}>取消</Button>
              </Form>
        </div>
        <div  className={`${this.state.isShow?'':styles.is_show}`}>
          <Form layout="inline" initialValues={{type:-1}} ref={this.formRef1} className={styles.filterForm}>
            <Row>
              <Col>
                  <Form.Item label="名称"   name="searchName">
                      <Input placeholder="请输入客户名称/证件号查询"   />
                  </Form.Item>
              </Col>
              <Col>
                  <Form.Item label="客户类型："   name="type">
                      <Select >
                          {pp}
                      </Select>
                  </Form.Item>
              </Col>
              <Col>
                  <Button type="primary" onClick={() =>this.getList()}>查询</Button>
                  <Button type="primary" onClick={() =>this.resets()}>重置</Button>
              </Col>
              <Col>
                  <Button  type="primary" onClick={()=>{this.change()}}>变更客户性质</Button>
                  <Button  type="primary" onClick={()=>{this.addItem(1)}}>新增内部单位</Button>
                  <Button  type="primary" onClick={()=>{this.addItem(1)}}>新增外部客户</Button>
              </Col>
            </Row>
          </Form>
  				<Row className="DeptList" style={{marginBottom:20}}>
  						<Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
                <Table rowKey={e => e.id}  columns={this.state.list} dataSource={this.state.data}   pagination={paginationProps}/>
  						</Spin>
  				</Row>
      </div>
			</div>
		)
  }
}

export default Apply
