import React, {Component} from 'react'
import {Row, Col,Table, message, Spin, Button, Modal, Card,Form, Input,Select} from 'antd';
import * as API from '../../api/index'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
import CrmShow from '../../components/crm/crmShow.jsx'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { withRouter } from 'react-router-dom'
import {tableStyleFun } from '@public/'
const { TextArea } = Input;
class CrmList extends Component {
  formRef = React.createRef();
      state={
        list: [
          {
            title: '接收人',
            dataIndex: 'targetOperatorName',
            key: 'targetOperatorName',
            width:190
          },
          {
            title: '新增时间',
            dataIndex: 'createTime',
            key: 'createTime',
            width:200,
          },
          {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            width:150,
            render:(text,record) =>(<div>{this.statusStr(record.status)}</div>)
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
                    ishasBtn(this.props.location.state,'查看')?<Col><a className="goldLink" onClick={()=>this.show(record)}>查看</a></Col>:<a className="goldLink" onClick={()=>this.show(record)}>查看</a>
                  }
                   {
                    ishasBtn(this.props.location.state,'编辑')?<Col><a className="goldLink" onClick={()=>this.edit(record)}>编辑</a></Col>:<a className="goldLink" onClick={()=>this.edit(record)}>编辑</a>
                  }
                   {
                    ishasBtn(this.props.location.state,'删除')?<Col><a className="goldLink" onClick={()=>this.del(record)}>删除</a></Col>:<a className="goldLink" onClick={()=>this.del(record)}>删除</a>
                  }
                   {
                    ishasBtn(this.props.location.state,'申请')?<Col><a className="goldLink" onClick={()=>this.apply(record)}>申请</a></Col>:<a className="goldLink" onClick={()=>this.apply(record)}>申请</a>
                  }
                </>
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
              title: '证件号',
              dataIndex: 'certNumber',
              key: 'certNumber',
              width:150,
            },
                {
                title: '状态',
                dataIndex: 'status',
                key: 'status',
                width:150,
                render:(text,record) =>(<div>{this.statusStr(record.status)}</div>)
            },  
          ],
        title:'新增',
        placeholder:'请输入关键字选择',
        searchName:'',
        loading:false,
        loading1:false,
        confirmLoading:false,
        isModalVisible:false,
        data:[],
        data1:[],
        type:'',
        page:1,
        pageSize:10,
        total:1,
        page1:1,
        total1:1,
        columns:{},
        isShow:1,
        selectedRowKeys: [],
        nameList:[],
      }
  	componentWillMount(){
  		this.getList();
  	}

      onSelectChange = selectedRowKeys => {
        console.log('selectedRowKeys changed: ', selectedRowKeys);
        this.setState({ selectedRowKeys });
      };
      statusStr =(status)=>{
        switch (status) {
          case '0':
            return '草稿'
            break;
          case '1':
            return '审批中'
            break;
          case '2':
            return '成功'
            break;
        }
      }

	getList = async(obj) => {
    this.setState({
      loading:true,
    })
    API.POST('/znd/v1/customer/batch/list',{searchName:this.state.searchName,pageNum:obj?obj:this.state.page,pageSize:this.state.pageSize}).then((res)=>{
      console.log(res);
      if(res.code === '000000'){
        this.setState({
          data:res.data.listSearchDTOList||[],
          loading:false,
          total:res.data.totalCount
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
        API.POST('/znd/v1/customer/batch/handle/list',{searchName:this.state.searchName,pageNum:obj?obj:this.state.page1,pageSize:this.state.pageSize}).then((res)=>{
          console.log(res);
          if(res.code === '000000'){
            this.setState({
              data1:res.data.batchList||[],
              loading1:false,
              total1:res.data.totalCount
            })
          }else{
            message.error(res.msg);
          }
        })
        }

  getDetail= async(batchId)=>{
    API.GET('/znd/v1/customer/batch/view',{batchId:batchId}).then((res)=>{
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

  add=()=>{
    this.setState({
        isShow:0,
        title:'新增',
      }) 
  }

  edit=()=>{

    //数据回显
    this.setState({
        isShow:0,
        title:'编辑',
      }) 
  }

  del=(obj)=>{
    
  }

  apply=(obj)=>{

  }

  show=(obj)=>{
    this.getDetail(obj.batchId);
    this.setState({
      isShow:2,
      title:'查看客户',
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


  handleChange =(e,value)=>{
    this.setState({
      searchName:e.target.value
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

  handleIn =value=>{
    for(var i in this.state.nameList){
        if(value ==this.state.nameList[i].customerNo){
            this.setState({
              legal:pp
            })
        }
    }
  }

  clearLegal=()=>{
    this.setState({
      legal:{}
    })
  }


  resets =()=>{
    this.setState({
      searchName:'',
    })
    setTimeout(()=>{
            this.getList();
        },0);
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
                onChange: (current) => this.pageChange(current), //点击当前页码
            }

            const { selectedRowKeys } = this.state;
            const rowSelection = {
            selectedRowKeys,
            onChange: this.onSelectChange,
            selections: [
                Table.SELECTION_ALL,
                Table.SELECTION_INVERT,
                Table.SELECTION_NONE,
            ],
            };

            let options =[];
            if(this.state.nameList.length>0){
              this.state.nameList.map((d,i) => options.push(
                <Select.Option key={d.customerNo}>{d.name}</Select.Option>
              ));
            }

            let addDom =[];
            addDom.push(
                <Row gutter={24} key={2}>
                    <Form.Item  label="batchId"  name="batchId"  style={{display:'none'}}><Input /></Form.Item>
                    <Col span={12} >
                        <Form.Item  label="客户名称"  className="labelWidth" name="name" rules={[{required: true,message: '请填写客户名称',},]}>
                            <Input size="large"  placeholder="请输入客户名称/证件号查询" value={this.state.searchName} />
                            <Button  shape="round" className={`goldBtn`} style={{margin:'0 0 0 10px'}}  onClick={() =>this.getList1()}>查询</Button>
                        </Form.Item>
                    </Col>
                    <Col span={12} >
                        <Form.Item  label="接收人"  className="labelWidth" name="name" rules={[{required: true,message: '请填写客户名称',},]}>
                        <Select
                            showSearch
                            allowClear
                            placeholder={this.state.placeholder}
                            defaultActiveFirstOption={false}
                            filterOption={false}
                            onSearch={this.handleSearch}
                            onChange={this.handleIn}
                            onClear={this.clearLegal}
                            >
                            {options}
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={24}>
                          <Form.Item className="remarks"  label="变更原因"  name="remark" rules={[{ required: true, message: '变更原因为必填项' }]}>
                              <TextArea  autoSize={{ minRows: 2, maxRows: 6 }} className='remarks' placeholder="请输入变更原因" style={{width:'100%',borderRadius:'4px'}} maxLength={500} showCount/>
                          </Form.Item>
                      </Col>
                </Row>
            )

          

		return (
			<div className={`${styles.applyList}`}>
                    <div  className={`${styles.card_container} ${this.state.isShow==1?styles.is_show:styles.is_hide}`}>
                    <Card bordered={false}   className="common_cardStyle">
                        <Form layout="inline" className={styles.filterForm}>
                            <Col>
                                <Form.Item   >
                                    <Input size="large"  placeholder="请输入客户名称/证件号查询" value={this.state.searchName} onChange={this.handleChange}  />
                                </Form.Item>
                            </Col>
                            <Col>
                                <Button  shape="round" className={`goldBtn`} onClick={() =>this.getList(1)}>查询</Button>
                                <Button  shape="round" className={`defaultBtn` } onClick={() =>this.resets()}>重置</Button>
                            </Col>
                            <Col className={`${styles.right}`}>
                                <Button  shape="round" className={`goldBtn` } onClick={() =>this.add()}>新增</Button>
                            </Col>
                        </Form>
                    </Card>
                    <Row className="DeptList" style={{margin:20}}>
                        <Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
                            <Table  rowKey={e => e.batchId} className="common_table"  rowClassName={(record, index) => tableStyleFun(index)}  scroll={{ x: 1500,}}  columns={this.state.list} dataSource={this.state.data}   pagination={paginationProps}/>
                        </Spin>
                    </Row>
                </div>
                <div className={`${styles.addOredit} ${this.state.isShow==0?styles.is_show:styles.is_hide}`}>
                    <div className={styles.titles}>{this.state.title}</div>
                    <Form
                        ref={this.formRef}
                        className="common_formStyle accountForm"
                        onFinish={this.onFinish}
                    >
                    {addDom}
                    <Row className="DeptList" style={{margin:20}}>
                        <Spin  spinning={this.state.loading1} size="large" tip="努力加载中...">
                            <Table  rowKey={e => e.customerId} className="common_table" rowSelection={rowSelection}  rowClassName={(record, index) => tableStyleFun(index)}  scroll={{ x: 1500,}}  columns={this.state.list1} dataSource={this.state.data1}   pagination={paginationProps1}/>
                        </Spin>
                    </Row>
                    </Form>
                    <Col span={24} className={styles.btns} >
                        <Button className="defaultBtn" onClick={()=>{this.setState({isShow:1})}}>取消</Button>
                        <Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>保存</Button>
                        <Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>提交</Button>
                    </Col>
                </div>
                <div className={`${styles.addOredit} ${this.state.isShow==2?styles.is_show:styles.is_hide}`}>
                    <div className={styles.titles}>{this.state.title}</div>
                    <CrmShow column={this.state.columns}/>
                    <Col style={{textAlign:'center'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>关闭</Button></Col>
                </div>
                <Modal title="审批记录" forceRender  width={960} visible={this.state.isModalVisible}  onCancel={this.hdCancel} footer={[
                    <Button className="goldBtn" onClick={this.hdCancel}>关闭</Button>]}>
                </Modal>
			</div>
		)
  }
}

export default withRouter(CrmList)
