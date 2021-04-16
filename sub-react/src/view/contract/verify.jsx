import React, {Component} from 'react'
import {Row, Col,Tabs,Table,Card,message, Spin, Button, Modal, Form, Input,Select} from 'antd';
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
class ContractVerify extends Component {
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

	getList = async(obj) => {
    this.setState({
      loading:true,
    })
    API.POST('/znd/v1/contract/apply/doing',{key:this.state.searchName,enablePaging:true,type:this.state.type,range:this.state.range,pageNum:obj?obj:this.state.page,pageSize:this.state.pageSize}).then((res)=>{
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
    API.POST('/znd/v1/contract/apply/done',{searchName:this.state.searchName1,enablePaging:true,type:this.state.type1,range:this.state.range1,pageNum:obj?obj:this.state.page1,pageSize:this.state.pageSize}).then((res)=>{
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
                         <td colSpan={2}>
                           {secondItem.fieldBefore=='INTERNAL'?'内部客户':secondItem.fieldBefore=='EXTERNAL'?'外部客户':secondItem.fieldBefore}
                         </td>
                         <td colSpan={2}>
                           {secondItem.fieldAfter=='INTERNAL'?'内部客户':secondItem.fieldAfter=='EXTERNAL'?'外部客户':secondItem.fieldAfter}
                         </td>
                   </tr>
                 )
               )
             }
          </tfoot>
        </table>
      ))
    }else{
      recordList.push(<div style={{textAlign:'center'}}>暂无数据</div>)
    }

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
                         <Select  value={this.state.type} onChange={this.handleselect} placeholder="请选择">
                            {ranges}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="合同类别" >
                         <Select  value={this.state.range} onChange={this.handleselectr} placeholder="请选择">
                            {types}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Button type="primary" className={`goldBtn`} onClick={() =>this.getList(1)}>查询</Button>
                     <Button type="primary" className={`defaultBtn`} onClick={() =>this.resets()}>重置</Button>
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
                         <Select  value={this.state.type1} onChange={this.handleselect1} placeholder="请选择">
                            {ranges}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="合同类别" >
                         <Select  value={this.state.range1} onChange={this.handleselect1r} placeholder="请选择">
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

      <div className={`${styles.addOredit} ${this.state.isShow==4?styles.is_show:styles.is_hide}`}>
        <div className={styles.titles}>{this.state.title}</div>
        {recordList}
        <Col style={{textAlign:'center',margin:'40px'}}><Button className="goldBtn" onClick={this.closes}>关闭</Button></Col>
      </div>
      <Modal title="审批记录" forceRender width={960} visible={this.state.isModalVisible}  onCancel={this.hdCancel} footer={[
          <Button className="goldBtn" onClick={this.hdCancel}>关闭</Button>
      ]}>
        <WorkFlowRd onRef={ref => this.$WorkFlowRd=ref}/>
      </Modal>
     </div>
		)
  }
}

export default withRouter(ContractVerify)
