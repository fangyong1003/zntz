import React, {Component} from 'react'
import {Row, Col,Table, message, Spin, Button, Modal, Card,Form, Input,Space,Pagination,Select} from 'antd';
import {observer} from 'mobx-react'
import {CaretDownOutlined,CaretUpOutlined} from '@ant-design/icons';
import * as API from '../../api/index'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
import CrmShow from '../../components/crm/crmShow.jsx'
const layout = {
  labelCol: {
    span: 7,
  },
  wrapperCol: {
    span: 12,
  },
};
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
                    <Col><a className="goldLink" onClick={()=>this.show(record)}>查看</a></Col>
                </Space>
              )
            },
          },
        ],
        title:'新增',
        searchName:'',
        loading:false,
        confirmLoading:false,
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
    API.POST('/znd/v1/customer/list',{searchName:this.state.searchName,type:this.state.type,pageNum:this.state.page,pageSize:10}).then((res)=>{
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
      page:pagination.page
    });
		this.getList();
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
      type:-1
    })
  }


  showRecord=(flag)=>{
    this.setState({
      title:'修订记录',
      isShow:3,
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
               <td className={styles.oddNum}>修订人<CaretUpOutlined style={{color: '#ba9152'}}/><CaretDownOutlined style={{color:'#ba9152'}}/></td>
               <td>{items.applyOperatorName}</td>
               <td className={styles.oddNum}>修订时间</td>
               <td>{items.updateTime}</td>
               <td className={styles.oddNum}>审批记录</td>
               <td><a className={styles.shows}>查看</a></td>
           </tr>
          </tbody>
          <tfoot >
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
          <Card bordered={false} hoverable={true}  className="common_cardStyle">
            <Form layout="inline" className={styles.filterForm}>
                <Col>
                    <Form.Item   >
                        <Input size="large"  placeholder="请输入客户名称/证件号查询" value={this.state.searchName} onChange={this.handleChange}  />
                    </Form.Item>
                </Col>
                <Col>
                    <Form.Item label="客户类型" >
                        <Select  size="large"  value={this.state.type} onChange={this.handleselect} >
                            {pp}
                        </Select>
                    </Form.Item>
                </Col>
                <Col>
                    <Button  shape="round" className={`${styles.tt} goldBtn`} onClick={() =>this.getList()}>查询</Button>
                    <Button  shape="round" className={`${styles.tt} defaultBtn` } onClick={() =>this.resets()}>重置</Button>
                </Col>
            </Form>
          </Card>
          <Row className="DeptList" style={{margin:20}}>
             <Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
                <Table  rowKey={e => e.id}  scroll={{ x: 1500,}}  columns={this.state.list} dataSource={this.state.data} onChange={this.pageChange}  pagination={{ ...this.state.page}}/>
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
			</div>
		)
  }
}

export default CrmList
