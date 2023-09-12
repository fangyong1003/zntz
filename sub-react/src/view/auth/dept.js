import React, {Component} from 'react'
import {Row, Col, Table,Card, message, Spin, Button, Popconfirm, Modal, Form, Input,Select} from 'antd';
import './dept.scss'
import '@assets/css/public.scss'
import '@assets/css/crmapply.scss'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import * as API from '../../api/index'
import {tableStyleFun } from '@public/'
const layout = {
  labelCol: {
    span: 7,
  },
  wrapperCol: {
    span: 12,
  },
};
class Dept extends Component {
  formRef = React.createRef();
      state={
        visibles:false,
        list: [
          {
            title: '部门编号',
            dataIndex: 'organizeNo',
            key: 'organizeNo',
            width:150
          },
          {
            title: '部门名称',
            dataIndex: 'name',
            key: 'name',
          },
          {
            title: '部门负责人',
            dataIndex: 'organizeLeaderRoleNameSelf',
            key: 'organizeLeaderRoleNameSelf',
          },
          {
            title: '分管领导',
            dataIndex: 'chargeRoleNameSelf',
            key: 'chargeRoleNameSelf',
          },
          {
            title: '更新时间',
            dataIndex: 'updateTime',
            key: 'updateTime',
            width:180
          },
          {
            title: '状态',
            dataIndex: 'statusDesc',
            key: 'statusDesc',
            width:80
          },
          {
            title: '操作',
            key: 'action',
            width:150,
            render: (text, record) => {
              return (
                <>
                       {ishasBtn(this.props.location.state,'编辑')? <a className="goldLink" onClick={()=>this.addItem(2,record)}>编辑</a>:null}
                     {record.status=='0'?
                       <Popconfirm
                          title="请确认是否禁用该部门！"
                          onConfirm={() => this.sets(0,record.organizeNo)}
                          okText="确 定"
                          cancelText="取 消"
                        >
                            {ishasBtn(this.props.location.state,'禁用')? <a className="goldLink">禁用</a>:null}
                        </Popconfirm>
                        :
                        <Popconfirm
                           title="请确认是否启用该部门！"
                           onConfirm={() => this.sets(1,record.organizeNo)}
                           okText="确 定"
                           cancelText="取 消"
                          >
                            {ishasBtn(this.props.location.state,'启用')? <a className="goldLink">启用</a>:null}
                         </Popconfirm>
                     }
                     {record.showDel?
                     <Popconfirm
                        title="请确认是否删除该部门！"
                        onConfirm={() => this.deleteDept(record.organizeNo)}
                        okText="确 定"
                        cancelText="取 消"
                      >
                          {ishasBtn(this.props.location.state,'删除')? <a className="goldLink">删除</a>:null}
                      </Popconfirm>
                      :null
                   }

                </>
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
        datas:[],
        status:-1,
        page:1,
        pageSize:10,
        total:1,
        deptOption:[],
        perOption:[],
        stageList:[],
        disableds:false,
        searchName:''
      }
	componentWillMount(){
		this.getList();
    console.log(this);
	}
  deleteDept = id => {
    API.GET('/common/sys/v1/dept/del',{deptId:id}).then((res)=>{
      if(res.code === '000000'){
        message.success(res.msg);
        this.getList();
      }else{
        message.error(res.msg);
      }
    })
  }
	addItem = (type,record) => {
    this.getDataList();
		if(type===1){
			this.setState({
				visible: true,
				title:'新增',
        disableds:false,
        perOption:[]
		  });
      this.formRef.current.resetFields();
		}else if(type===2){
			this.setState({
				visible: true,
				title:'编辑',
		  });
        this.formRef.current.resetFields();
        this.formRef.current.setFieldsValue({
            parentOrganizeNo:record.parentOrganizeNo,
            organizeNo:record.organizeNo,
            name:record.name,
            chargeRoleNo:record.chargeRoleNo,
            organizeLeaderRoleNo:record.organizeLeaderRoleNo,
          });
          let pp =[];
          let parentDept =[];
          if(record.chargeRoleNo){
            pp.push({roleAndOperators:record.chargeRoleNameSelf,roleNo:record.chargeRoleNo});
          }
          if(record.organizeLeaderRoleNo&&record.organizeLeaderRoleNo!=record.chargeRoleNo){
            pp.push({roleAndOperators:record.organizeLeaderRoleNameSelf,roleNo:record.organizeLeaderRoleNo});
          }
          if(record.parentOrganizeNo){
            parentDept.push({organizeNo:record.parentOrganizeNo,name:record.parentOrganizeName});
          }

          this.setState({
            disableds:true,
            perOption:pp,
            stageList: parentDept
          })
		}
	}
  sets =(obj,organizeNo) =>{
    API.GET('/common/sys/v1/dept/enable',{organizeNo:organizeNo,enable:obj}).then((res)=>{
      if(res.code === '000000'){
        this.getList();
      }else{
        message.error(res.msg);
      }
    })
  }
  setVals =(e)=>{
    this.setState({
        searchName:e.target.value
    })
  }
	getList = () => {
    this.setState({
      loading:true,
    })
    API.POST('/common/sys/v1/dept/list',{status:this.state.status,pageNum:this.state.page,pageSize:this.state.pageSize,searchName:this.state.searchName}).then((res)=>{
      this.setState({
        loading:false,
      })
      if(res.code === '000000'){
        this.setState({
          data:res.data.list||[],
          total:res.data.total
        })
      }else{
        message.error(res.msg);
      }
    })
	}

  getDataList=()=>{
    API.POST('/common/sys/v1/dept/list',{status:-1,pageNum:1,pageSize:100,searchName:''}).then((res)=>{
      if(res.code === '000000'){
        this.setState({
          datas:res.data.list||[],
        })
      }else{
        message.error(res.msg);
      }
    })
  }

  handleSearch = value => {
    if (value) {
      API.POST('/common/sys/v1/role/for/list',{roleName:value}).then((res)=>{
        if(res.code === '000000'){
          this.setState({
            perOption:res.data||[],
          })
        }else{
          message.error(res.msg);
        }
      })
    } else {
      this.setState({ perOption: [] });
    }
  };

  handleDeptSearch = value => {
    if (value) {
      API.POST('/common/sys/v1/dept/list',{roleName:value}).then((res)=>{
        if(res.code === '000000'){
          this.setState({
            stageList:res.data.list||[],
          })
        }else{
          message.error(res.msg);
        }
      })
    } else {
      this.setState({ stageList: [] });
    }
  };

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
     this.setState({
           confirmLoading:true
     });
     let deepCopy = JSON.parse(JSON.stringify(fieldsValue));
     deepCopy.parentOrganizeNo = deepCopy.parentOrganizeNo==''||deepCopy.parentOrganizeNo==undefined?"":deepCopy.parentOrganizeNo;
     if(this.state.title=="新增"){
       API.POST('/common/sys/v1/dept/add',deepCopy).then((res)=>{
        if(res.code === '000000'){
          this.setState({
            visible:false,
            confirmLoading:false
          })
          message.success('操作成功！');
          this.getList(1);
        }else{
          message.error(res.msg);
          this.setState({
                confirmLoading:false
          });
        }
      })
     }else{
       API.POST('/common/sys/v1/dept/edit',deepCopy).then((res)=>{
        if(res.code === '000000'){
          this.setState({
            visible:false,
            confirmLoading:false
          })
          message.success('操作成功！');
          this.getList(1);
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
    const deptOptions = this.state.stageList.map(d => <Select.Option value={d.organizeNo} key={d.organizeNo}>{d.name}</Select.Option>);
    const options = this.state.perOption.map(d => <Select.Option value={d.roleNo} key={d.roleNo}>{d.roleAndOperators}</Select.Option>);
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
          cancelText="取消"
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
            className="common_cardsStyle paddingR"
             ref={this.formRef}
            onFinish={this.onFinish}
          >
          <Form.Item
            label="organizeNo"
            name="organizeNo"
            style={{display:'none'}}
          >
          <Input />
          </Form.Item>
            <div className='FromRow'>
                  <Form.Item
                      label="公司名称"
                      className="labelWidth pp"
                      >
                  浙江农资集团投资发展有限公司
                  </Form.Item>
                  <Form.Item
                      label="部门名称"
                      name="name"
                      className="labelWidth"
                      rules={[
                        {
                          required: true,
                          message: '请填写部门名称',
                        },
                      ]}
                      >
                    <Input />
                  </Form.Item>
          </div>
              <div className='FromRow'>
                    <Form.Item
                        label="部门负责人"
                        className="labelWidth"
                        name="organizeLeaderRoleNo"
                        >
                        <Select
                          showSearch
                          className="martop10"
                          placeholder={this.props.placeholder}
                          style={this.props.style}
                          defaultActiveFirstOption={false}
                          filterOption={false}
                          allowClear
                          onSearch={this.handleSearch}
                          notFoundContent={null}
                        >
                          {options}
                        </Select>
                    </Form.Item>              
                <Form.Item
                  label="分管领导"
                  className="labelWidth"
                  name="chargeRoleNo"
                  >
                  <Select
                    showSearch
                    className="martop10"
                    placeholder={this.props.placeholder}
                    style={this.props.style}
                    defaultActiveFirstOption={false}
                    filterOption={false}
                    allowClear
                    onSearch={this.handleSearch}
                    notFoundContent={null}
                  >
                    {options}
                  </Select>
              </Form.Item>
        </div>
        <div className='FromRow' >
              <Form.Item
                  label="上级部门"
                  // style={{marginBottom:0}}
                  className="labelWidth"
                  name="parentOrganizeNo"
                  >
                 <Select
                    showSearch
                    className="martop10"
                    placeholder={this.props.placeholder}
                    style={this.props.style}
                    defaultActiveFirstOption={false}
                    filterOption={false}
                    allowClear
                    onSearch={this.handleDeptSearch}
                    notFoundContent={null}
                  >
                    {deptOptions}
                  </Select>
              </Form.Item>
            </div>
          </Form>
        </Modal>
        <Card bordered={false}   className="common_cardStyle">
          <Row  align="right">
                <Col style={{width:'250px'}}>
                  <Input placeholder="请输入部门名称进行查询"  onChange={(e)=>this.setVals(e)}/>
                </Col>
                <Col className="searchs"><Button className='goldBtn' onClick={() =>this.getList()}>查询</Button></Col>
                <div  className="adds"><Button className='goldBorderBtn' onClick={() =>this.addItem(1)}>新增</Button></div>
          </Row>
        </Card>
				<Row className="DeptList" style={{margin:20}}>
						<Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
              <Table  rowKey={e => e.id}  className="common_table" rowClassName={(record, index) => tableStyleFun(index)}    columns={this.state.list} dataSource={this.state.data}  pagination={paginationProps}/>
						</Spin>
				</Row>
			</div>
		)
  }
}

export default withRouter(Dept)
