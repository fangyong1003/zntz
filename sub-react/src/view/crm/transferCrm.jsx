import React, {Component} from 'react'
import {Row, Col,Table, message, Spin, Button, Modal, Card,Form, Input,Select} from 'antd';
import * as API from '../../api/index'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
import CrmShow from '../../components/crm/crmShow.jsx'
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord.jsx'
import CrmTrans from '../../components/crm/crmShowTrans'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { withRouter } from 'react-router-dom'
import {tableStyleFun ,authUrl } from '@public/'
const { TextArea } = Input;
class transferCrm extends Component {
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
            width:180,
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
                   <a className="goldLink" onClick={()=>this.shows(record)}>查看</a>
                  }
                   {
                     record.status=='0'?<a className="goldLink" onClick={()=>this.edit(record)}>编辑</a>:''
                  }
                   {
                   record.status=='0'? <a className="goldLink" onClick={()=>this.del(record)}>删除</a>:''
                  }
                   {
                    (record.status=='0'&&record.processId!=null)? <a className="goldLink" onClick={()=>this.edit(record)}>申请</a>:''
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
              width:120,
              render:(text,record) =>(<div className="goldLink" onClick={()=>this.show(record)}>{record.customerNo}</div>)
            },
            {
              title: '客户名称',
              dataIndex: 'name',
              key: 'name',
              width:150,
            },
            {
              title: '证件号',
              dataIndex: 'certNumber',
              key: 'certNumber',
              width:150,
            },
            {
              title: '经办人',
              dataIndex: 'managementName',
              key: 'managementName',
              width:150,
            },
            {
              title: '状态',
              dataIndex: 'status',
              key: 'status',
              width:100,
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
        column:{},
        isShow:1,
        selectedRowKeys: [],
        nameList:[],
        customerNames:'',
        forms:{
            customerIds:[],
            acceptOperatorNo:'',
            acceptOperatorName:'',
            processRemark:'',
            batchId:''
        },
        confirm:false,
        keybox:[]
      }
        componentWillMount(){
            this.getList();
        }
        async componentDidMount(){
          if(this.getQueryStr()&&this.getQueryStr().visible=='show'){
              await this.add();
          }
      }
      getQueryStr = () =>{
          let str = this.props.location.search;
          if(str !=='' && str !== undefined){
              let newUrl = JSON.parse("{" + 
                  str.replace("?", "\"")
                      .replace(new RegExp(/(&)/g),'\",\"')
                      .replace(new RegExp(/(=)/g),'\":\"')
                  + "\"}")
              return newUrl
          }
      }
      onSelectChange = selectedRowKeys => {
        //当前页选中id
        let pp =this.state.keybox;//未处理之前的选中


        //获取当前分页下所有id
        let tt = this.state.data1.map(item=>{
          return item.customerId
        })


        //移除当前页所有id
        for(var i = 0;i < tt.length; i++) {
          for(var j = 0; j < pp.length; j++) {
              if(pp[j] === tt[i]) {
                pp.splice(j,1);
                  j--;
              }
          }
        }


        //当前页已选中push进去
        let c = pp.concat(selectedRowKeys);
        this.setState({
          selectedRowKeys:selectedRowKeys,
          keybox:c
         });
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
            return '通过'
            break;
          case '3':
            return '不通过'
            break;  
          case '99':
            return '退回'
            break;  
        }
      }

	getList = async(obj) => {
        this.setState({
        loading:true,
        })
        API.POST('/znd/v1/customer/batch/list',{searchName:this.state.searchName,pageNum:obj?obj:this.state.page,pageSize:this.state.pageSize}).then((res)=>{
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
        API.POST('/znd/v1/customer/batch/handle/list',{searchName:this.state.forms.searchName,pageNum:obj?obj:this.state.page1,pageSize:this.state.pageSize,batchId:this.state.forms.batchId}).then((res)=>{
          if(res.code === '000000'){
            this.setState({
              data1:res.data.batchList||[],
              loading1:false,
              total1:res.data.totalCount,
              selectedRowKeys:this.state.keybox
            })
          }else{
            message.error(res.msg);
          }
        })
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

  add= async ()=>{
    this.formRef.current.resetFields();
    this.setState({
        isShow:0,
        title:'新增',
        forms:{
            customerIds:[],
            acceptOperatorNo:'',
            acceptOperatorName:'',
            processRemark:'',
            batchId:''
        },
        keybox:[],
        selectedRowKeys:[],
        page1:1
      }) 
      this.getList1();
      this.handleSearch();
  }

  edit=(obj)=>{
    this.handleSearch();
    API.GET('/znd/v1/customer/batch/view',{batchId:obj.batchId,type:1}).then((res)=>{
        if(res.code === '000000'){
          let item = res.data;
          let pp = item.customerIds.split(",")||[];
          item.batchId = obj.batchId;
          item.acceptOperatorName = obj.targetOperatorName;
          item.acceptOperatorNo = item.targetOperatorNo;
          this.setState({
            forms:item,
            data1:item.pageWrapper.batchList,
            isShow:0,
            title:'编辑',
            total1:item.pageWrapper.totalCount,
            selectedRowKeys:pp,
            keybox:pp,
            page1:1
          })

          this.formRef.current.setFieldsValue({
            processRemark:item.processRemark,
            acceptOperatorName:item.targetOperatorName
          })

          for(var i in this.state.nameList){
            for(var j in this.state.nameList[i].operatorWrappers){
                if(item.targetOperatorName ==this.state.nameList[i].operatorWrappers[j].name){
                    this.formRef.current.setFieldsValue({
                        acceptOperatorNo:this.state.nameList[i].operatorWrappers[j].operatorNo,
                    })
                    this.setState({
                        acceptOperatorNo:this.state.nameList[i].operatorWrappers[j].operatorNo,
                    })
                }
            }
        }
         
        }else{
          message.error(res.msg);
        }
      })
  }

  del=(obj)=>{
    API.GET('/znd/v1/customer/batch/handle/execute/delete',{batchId:obj.batchId}).then((res)=>{
        if(res.code === '000000'){
            this.getList();
        }else{
          message.error(res.msg);
        }
      })
  }

  show=(obj)=>{
    this.getDetail(obj.customerNo);
    this.setState({
      isShow:2,
      title:'查看客户',
    })
   
  }

  shows=(obj)=>{
    API.GET('/znd/v1/customer/batch/view',{batchId:obj.batchId,type:0}).then((res)=>{
        if(res.code === '000000'){
          let item = res.data;
            this.setState({
                isShow:3,
                title:'查看客户',
                column:item
            })
        }else{
          message.error(res.msg);
        }
      })
      this.$WorkFlowRd2.getList(obj.processId);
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
      page1:pagination,
    });
    setTimeout(()=>{
            this.getList1();
        },0);

  }


  handleChange =(e,value)=>{
    this.setState({
      searchName:e.target.value
    })
  }

  
  handleChange1 =(e,value)=>{
    this.state.forms.searchName = e.target.value;
    this.setState({
        forms:this.state.forms
    })
  }
  handleSearch = () => {
    API.GET('/znd/v1/customer/batch/handle/syslist').then((res)=>{
        if(res.code === '000000'){
          let item = res.data;
          this.setState({
            nameList:item
          })
        }else{
          message.error(res.msg);
        }
      })
  };

  handleIn =value=>{
        for(var i in this.state.nameList){
            for(var j in this.state.nameList[i].operatorWrappers){
                if(value ==this.state.nameList[i].operatorWrappers[j].operatorNo){
                    let tt ={
                        acceptOperatorName:this.state.nameList[i].operatorWrappers[j].name,
                        acceptOperatorNo:this.state.nameList[i].operatorWrappers[j].operatorNo   
                    }
                    let pp = Object.assign(this.state.forms,tt)
                    this.setState({
                        forms:pp
                    })
                }
            }
        }
  }

  clearLegal=()=>{
    this.setState({
      legal:{}
    })
  }

  onFinish= async (index)=>{
    await this.submits(index)
    if(this.getQueryStr()){
      authUrl('/backlog/createworkflow',this.props)
    }
  }


  submits= async (index)=>{
        if(index==1){
            const fieldsValue =  this.formRef.current.validateFields();
            let pp = this.state.forms;
            let tt =[];
            if(this.state.keybox.length>0){
                pp.customerIds = this.state.keybox.join(',');
            }
            API.GET('/znd/v1/customer/batch/handle/check',{customerIds:pp.customerIds}).then((res)=>{
                if(res.code === '000000'){
                  let datas =res.data;
                  let pp = this.state.forms;
                  pp.customerIds = datas.customerIds;
                  this.setState({
                    forms:pp
                  })
                  if(datas.customerNames!=''){
                    //未通过
                    this.setState({
                        confirm:true,
                        forms:pp,
                        customerNames:datas.customerNames
                    }) 
                  }else{
                    this.forceSub();
                  }
                }else{
                  message.error(res.msg);
                  this.setState({
                    loading:false,
                  })
                }
              })
        }else{
            let pp = this.state.forms;
            if(this.state.keybox.length>0){
              pp.customerIds = this.state.keybox.join(',');
          }
            pp.processRemark =this.formRef.current.getFieldsValue().processRemark;
            API.POST('/znd/v1/customer/batch/handle/execute/save',{...pp}).then((res)=>{
                if(res.code === '000000'){
                  this.setState({
                    isShow:1
                  })
                  message.success(res.msg);
                  this.getList();
                }else{
                  message.error(res.msg);
                }
            })
        }
  }

  forceSub=()=>{
    let pp = this.state.forms;
    pp.processRemark =this.formRef.current.getFieldsValue().processRemark;
    API.POST('/znd/v1/customer/batch/handle/execute/submit',{...pp}).then((res)=>{
        if(res.code === '000000'){
            this.setState({
                isShow:1,
                confirm:false
              })
              message.success(res.msg);
              this.getList();
        }else{
          message.error(res.msg);
        }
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

  cancels=()=>{
      this.setState({
          confirm:false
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
                <Select.OptGroup key={i} label={d.deptName}>
                    {
                        d.operatorWrappers.map((secondItem,y) =>(
                            <Select.Option key={`${y}${secondItem.operatorNo}`} value={secondItem.operatorNo}>{secondItem.name}</Select.Option>
                          )
                        )
                    }
                </Select.OptGroup>
              ));
            }

            let addDom =[];
            addDom.push(
                <Row gutter={24} key={2}>
                    <Form.Item  label="batchId"  name="batchId"  style={{display:'none'}}><Input /></Form.Item>
                    <Col span={12} >
                        <Form.Item  label="客户名称"  className="labelWidth" >
                            <Input size="large"  placeholder="请输入客户名称/证件号/经办人查询" value={this.state.forms.searchName}  onChange={this.handleChange1} />
                            <Button  shape="round" className={`goldBtn`} style={{margin:'0 0 0 10px'}}  onClick={() =>this.getList1(1)}>查询</Button>
                        </Form.Item>
                    </Col>
                    <Col span={12} >
                        <Form.Item  label="接收人"  className="labelWidth" name="acceptOperatorName" rules={[{required: true,message: '请选择接收人',},]}>
                        <Select
                            allowClear
                            placeholder={this.state.placeholder}
                            onChange={this.handleIn}
                            onClear={this.clearLegal}
                            >
                            {options}
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={24}>
                          <Form.Item className="remarks"  label="申请说明"  name="processRemark" rules={[{ required: true, message: '申请说明为必填项' }]}>
                              <TextArea  autoSize={{ minRows: 2, maxRows: 6 }} className='remarks' placeholder="请输入申请说明" style={{width:'100%',borderRadius:'4px'}} maxLength={500} showCount/>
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
                                    <Input size="large"  placeholder="请输入接收人查询" value={this.state.searchName} onChange={this.handleChange}  />
                                </Form.Item>
                            </Col>
                            <Col>
                                <Button  shape="round" className={`goldBtn`} onClick={() =>this.getList(1)}>查询</Button>
                                <Button  shape="round" className={`defaultBtn` } onClick={() =>this.resets()}>重置</Button>
                            </Col>
                            <Col className={`${styles.right}`}>
                                <Button  shape="round" className={`goldBtn` } onClick={() =>this.add()}>发起移交</Button>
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
                        onFinish={()=>this.onFinish(1)}
                    >
                    {addDom}
                    <Row className="DeptList" style={{margin:20}}>
                        <Spin  spinning={this.state.loading1} size="large" tip="努力加载中...">
                            <Table  rowKey={e => e.customerId} className="common_table" rowSelection={rowSelection}  rowClassName={(record, index) => tableStyleFun(index)}  columns={this.state.list1} dataSource={this.state.data1}   pagination={paginationProps1}/>
                        </Spin>
                        <div className="chosne">已选中{this.state.keybox.length}条</div>
                    </Row>
                    </Form>
                    <Col span={24} className={styles.btns} >
                        <Button className="defaultBtn" onClick={()=>{this.setState({isShow:1,page1:1},()=>{if(this.getQueryStr()){ authUrl('/backlog/createworkflow',this.props)}})}}>取消</Button>
                        <Button className="goldBtn" onClick={()=>{this.onFinish(0)}}>保存</Button>
                        <Button className="goldBtn" onClick={()=>{this.onFinish(1)}}>提交</Button>
                    </Col>
                </div>
                <div className={`${styles.addOredit} ${this.state.isShow==2?styles.is_show:styles.is_hide}`}>
                    <div className={styles.titles}>{this.state.title}</div>
                    <CrmShow column={this.state.columns}/>
                    <Col style={{textAlign:'center'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:0})}}>关闭</Button></Col>
                </div>
                <Modal title="温馨提示" visible={this.state.confirm} onCancel={this.cancels}  footer={null} width={500}>
                    <div style={{textAlign:'center',marginBottom:20}}>
                        {this.state.customerNames}正在审批中，无法发起移交申请
                        <div style={{color:'#BA9152'}}>*点击确认继续提交其他客户</div>
                    </div>
                    <Col style={{textAlign:'center'}}><Button className="defaultBtn"  onClick={this.cancels}>取消</Button>
                    <Button className="goldBtn"  onClick={this.forceSub}>确定</Button></Col>
                    </Modal>

                    <div className={`${styles.addOredit} ${this.state.isShow==3?styles.is_show:styles.is_hide}`}>
                    <div className={styles.titles}>{this.state.title}</div>
                        <CrmTrans key={123} column={this.state.column}/>
                        <Col style={{textAlign:'center'}}><Button className="defaultBtn"  onClick={()=>{this.setState({isShow:1})}}>关闭</Button></Col>
                        <div className={styles.titles} style={{marginTop:20}}>审批记录</div>
                       <Col span={24} ><WorkFlowRd onRef={ref => this.$WorkFlowRd2=ref}/></Col>
                    </div>  
			</div>
		)
  }
}

export default withRouter(transferCrm)
