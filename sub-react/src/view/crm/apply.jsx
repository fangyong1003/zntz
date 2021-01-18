import React, {Component} from 'react'
import {Row,Upload,Col, Table, message, Spin, Button, Popconfirm, Modal,Radio, Form, Input,Space,Pagination,Select} from 'antd';
import {observer} from 'mobx-react'
import { PlusCircleOutlined,MinusCircleOutlined,UploadOutlined } from '@ant-design/icons';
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
                     <a onClick={()=>this.editItem(record)}>编辑</a>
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
        bankList:[
          {
            bankNo:'',
            bankName:'',
            bankAccountNo:'',
            bankAccountName:''
          },
        ],
        isShow:true, //true 显示列表 false显示操作
        isleagle:false,
        type:'PERSON',
        nature:'INTERNAL'
      }
  	componentWillMount(){
  		this.getList();
      console.log(this.formRef.current);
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

	addItem = async(type) => {
    this.setState({
      isShow:false,
      title:'新增客户',
      type:'PERSON',
      nature:type==1?'INTERNAL':'EXTERNAL'
    });
    await	this.formRef.current.setFieldsValue({
        name:'你好啊',
        type:'PERSON'
      });
	}

  editItem =(record) =>{
    this.setState({
      isShow:false,
      title:'编辑客户',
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
    console.log(fieldsValue);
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

  onFinish = async(values,index) => {
    console.log(values,index);
    if(index==3){
       const fieldsValue = await this.formRef.current.validateFields();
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
  let pp = this.state.bankList.splice(i, 1);
    if(i==0){
      let tt ={
        bankAccountName:'',
        bankNo:'',
        bankName:'',
        bankAccountNo:''
      }
      pp.push(tt);
    }
    this.setState({
      bankList:pp
    })
  }
  addColumn=(i)=>{
    let oo =this.state.bankList;
    oo.push({
        bankAccountName:'',
        bankNo:'',
        bankName:'',
        bankAccountNo:''
      })
    this.setState({
      bankList:oo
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

    let tt=[];
    this.state.bankList.map((item,i) =>tt.push(
      <tr  key={i}>
        <td>{item.bankAccountName}</td>
        <td>{item.bankNo}</td>
        <td>{item.bankName}</td>
        <td>{item.bankAccountNo}</td>
        <td>
          {i==0?<span><PlusCircleOutlined onClick={()=>this.addColumn(i)}/></span>:''}
          <span><MinusCircleOutlined  onClick={()=>this.delColumn(i)}/></span>
        </td>
      </tr>
    ))

  let qq =[]
  console.log(this.state.type);
  if(this.state.type=='PERSON'){
    qq.push(
      <Row gutter={24} >
          <Form.Item  label="id"  name="id"  style={{display:'none'}}><Input /></Form.Item>
            <Col span={8} >
              <Form.Item  label="客户名称"  name="name" rules={[{required: true,message: '请填写客户名称',},]}>
                <Input />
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
                <Form.Item  label="变更依据"  >
                </Form.Item>
            </Col>
            <Col span={8} >
              <Form.Item  label="其他资料"  >
              </Form.Item>
            </Col></Row>
      )
  }else{
    qq.push(<Row gutter={24} >
        <Form.Item  label="id"  name="id"  style={{display:'none'}}><Input /></Form.Item>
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
            <Form.Item  label="法人是否实控人"  name="legalActualConsistent" >
              <Radio.Group onChange={this.changeleagl} >
                 <Radio value={1}>是</Radio>
                 <Radio value={0}>否</Radio>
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
              <Form.Item  label="联系人姓名"  name="relatedName" rules={[{required: true,message: '请填写联系人姓名',},]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8} >
              <Form.Item  label="联系人电话"  name="relatedIdNo" rules={[{required: true,message: '请填写联系人电话',},]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8} >  </Col>
              <Col span={8} >
                  <Form.Item  label="营业执照"  >
                  </Form.Item>
              </Col>
              <Col span={8} >
                  <Form.Item  label="法人身份证"  >
                  </Form.Item>
              </Col>
              <Col span={8} >
                  <Form.Item  label="失控人身份证"  >
                  </Form.Item>
              </Col>
              <Col span={8} >
                  <Form.Item  label="其他资料"  >
                  </Form.Item>
              </Col>
        </Row>)
  }



		return (
			<div className={`${styles.applyList}`}>
        <div  className={`${styles.addOredit} ${this.state.isShow?styles.is_show:''}`}>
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
                        <td>开户名称</td>
                        <td>开户行号</td>
                        <td>操作</td>
                    </tr>
                    {tt}
                   </tbody>
                 </table>
                  <Col span={24} ><Button type="primary" onClick={()=>{this.setState({isShow:true})}}>修订记录</Button></Col>
                   <Col span={24} className={styles.btns} >
                     <Button type="primary" onClick={()=>{this.setState({isShow:true})}}>取消</Button>
                      <Button type="primary" onClick={()=>{this.onFinish(1)}}>保存</Button>
                     <Button type="primary" onClick={()=>{this.onFinish(2)}}>提交（校验）</Button>
                      <Button type="primary" onClick={()=>{this.onFinish(3)}}>提交（不校验）</Button>
                   </Col>
              </Form>
        </div>
        <div  className={`${this.state.isShow?'':styles.is_show}`}>
          <Form layout="inline" initialValues={{type:'PERSON',}} ref={this.formRef1} className={styles.filterForm}>
            <Row>
              <Col>
                  <Form.Item label="名称"   name="searchName">
                      <Input placeholder="请输入客户名称/证件号查询"   />
                  </Form.Item>
              </Col>
              <Col>
                  <Form.Item label="客户类型："   name="type">
                      <Select >
                        <Select.Option  value="COMPANY">企业</Select.Option>
                        <Select.Option  value="PERSON">个人</Select.Option>
                      </Select>
                  </Form.Item>
              </Col>
              <Col>
                  <Button className={styles.tt} type="primary" onClick={() =>this.getList()}>查询</Button>
                  <Button className={styles.tt} type="primary" onClick={() =>this.resets()}>重置</Button>
              </Col>
              <Col>
                  <Button className={styles.tt}  type="primary" onClick={()=>{this.change()}}>变更客户性质</Button>
                  <Button className={styles.tt}  type="primary" onClick={()=>{this.addItem(1)}}>新增内部单位</Button>
                  <Button className={styles.tt}  type="primary" onClick={()=>{this.addItem(2)}}>新增外部客户</Button>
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
