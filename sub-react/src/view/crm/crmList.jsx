import React, {Component} from 'react'
import {Row, Col,Table, message, Spin, Button, Modal, Card,Form, Input,Select} from 'antd';
import {CaretDownOutlined,CaretUpOutlined} from '@ant-design/icons';
import * as API from '../../api/index'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
import CrmShow from '../../components/crm/crmShow.jsx'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { withRouter } from 'react-router-dom'
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord.jsx'
import {tableStyleFun } from '@public/'
class CrmList extends Component {
  formRef = React.createRef();
      state={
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
            render:(text,record) =>(<div>{this.typeStr(record.type)}</div>)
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
            title: '经办人',
            dataIndex: 'managementName',
            key: 'managementName',
            width:150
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
                </>
              )
            },
          },
        ],
        title:'新增',
        searchName:'',
        loading:false,
        confirmLoading:false,
        isModalVisible:false,
        data:[],
        type:'',
        page:1,
        pageSize:10,
        total:1,
        disableds:false,
        columns:{},
        isShow:1,
        typeOption:[
          {label:'全部',value:''},
          {label:'草稿',value:0},
          {label:'审批中',value:1},
          {label:'启用',value:2},
          {label:'失败',value:3},
        ],
      }
  	componentWillMount(){
  		this.getList();
  	}


	getList = async(obj) => {
    this.setState({
      loading:true,
    })
    API.POST('/znd/v1/customer/list',{searchName:this.state.searchName,type:this.state.type,pageNum:obj?obj:this.state.page,pageSize:this.state.pageSize}).then((res)=>{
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

  typeStr =(type)=>{
    switch (type) {
      case 'PERSON':
        return '个人'
        break;
      case 'COMPANY':
        return '有限公司'
        break;
      case 'PARTNERSHIP':
        return '合伙企业'
        break;
      case 'INDIVIDUAL_BUSINESS':
        return '个体工商户'
        break;
    }
  }


  getDetail= async(customerNo,type)=>{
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

  show=(obj)=>{
    this.getDetail(obj.customerNo,obj.type);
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


  handleselect =(e)=>{
    console.log(e);
    this.setState({
      type:e
    })
  }


  resets =()=>{
    this.setState({
      searchName:'',
      type:''
    })
    setTimeout(()=>{
            this.getList();
        },0);
  }


  showRecord=(flag)=>{
    this.setState({
      title:'修订记录',
      isShow:3,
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
  showDetail=(processId)=>{
    this.setState({
      isModalVisible:true,
      processId:processId
    })
    this.$WorkFlowRd.getList(processId);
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
                    <Form.Item label="客户类型" >
                        <Select  size="large"  value={this.state.type} onChange={this.handleselect} >
                          <Select.Option  value="">全部</Select.Option>
                          <Select.Option  value="PERSON">个人</Select.Option>
                      <Select.Option  value="COMPANY">有限公司</Select.Option>
                      <Select.Option  value="PARTNERSHIP">合伙企业</Select.Option>
                      <Select.Option  value="INDIVIDUAL_BUSINESS">个体工商户</Select.Option>
                        </Select>
                    </Form.Item>
                </Col>
                <Col>
                    <Button  shape="round" className={`goldBtn`} onClick={() =>this.getList(1)}>查询</Button>
                    <Button  shape="round" className={`defaultBtn` } onClick={() =>this.resets()}>重置</Button>
                </Col>
            </Form>
          </Card>
          <Row className="DeptList" style={{margin:20}}>
             <Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
                <Table  rowKey={e => e.id} className="common_table"  rowClassName={(record, index) => tableStyleFun(index)}  scroll={{ x: 1500,}}  columns={this.state.list} dataSource={this.state.data}   pagination={paginationProps}/>
             </Spin>
         </Row>
       </div>
       <div className={`${styles.addOredit} ${this.state.isShow==2?styles.is_show:styles.is_hide}`}>
         <div className={styles.titles}>{this.state.title}</div>
         <CrmShow column={this.state.columns}/>
         <Col span={24} ><Button className="goldBorderBtn" onClick={()=>this.showRecord()}>修订记录</Button></Col>
         <Col style={{textAlign:'center'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>关闭</Button></Col>
       </div>
       <div className={`${styles.addOredit} ${this.state.isShow==3?styles.is_show:styles.is_hide}`}>
         <div className={styles.titles}>{this.state.title}</div>
         {recordList}
         <Col style={{textAlign:'center',margin:'40px'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>关闭</Button></Col>
       </div>
       <Modal title="审批记录" forceRender  width={960} visible={this.state.isModalVisible}  onCancel={this.hdCancel} footer={[
           <Button className="goldBtn" onClick={this.hdCancel}>关闭</Button>
       ]}>
           <WorkFlowRd onRef={ref => this.$WorkFlowRd=ref}/>
       </Modal>
			</div>
		)
  }
}

export default withRouter(CrmList)
