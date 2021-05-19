import React, {Component} from 'react'
import {Row, Col,Tabs,Table,Card,message, Spin, Button, Modal, Form, Input,Select,Tag,Upload,DatePicker} from 'antd';
import { UploadOutlined,PlusOutlined} from '@ant-design/icons';
import * as API from '../../api/index'
import moment from 'moment';
import styles from '@assets/css/apply.module.scss';
import '@assets/css/crmVerify.scss'
import '@assets/css/crmapply.scss'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import ContractShow from '../../components/contract/contractShow.jsx'
import WorkFlowRd from '@/components/workFlow/workFlowRecord.jsx'
import { withRouter } from 'react-router-dom'
import { filterQueryString, tableStyleFun } from '@public/'
const { TabPane } = Tabs;
const { TextArea } = Input;
class ContractList extends Component {
  formRef = React.createRef();
  formRef1 =React.createRef();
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
          // {
          //   title: '状态',
          //   width:100,
          //   dataIndex: 'applyStatusName',
          //   key: 'applyStatusName',
          //   render:(text,record) =>(<div>{record.applyStatus=='1'?record.processTaskName:record.applyStatusName}</div>)
          // },
          {
            title: '操作',
            key: 'action',
            width:120,
            fixed: 'right',
            render: (text, record) => {
              return (
                <Row>
                    {
                      ishasBtn(this.props.location.state,'查看')?<Col><a className="goldLink" onClick={()=>this.show(record)}>查看</a></Col>:''
                    }
                </Row>
              )
            },
          },
        ],
        title:'新增',
        searchName:'',
        loading:false,
        confirmLoading:false,
        visible:false,
        data:[],
        type:'',
        range:'',
        rangeOption:[],
        page:1,
        pageSize:10,
        total:1,
        processId:'',
        applyId:'',
        disableds:false,
        columns:{},
        workFlow:{},
        isShow:1,
        typeOption:[],
        flag:false,
        relateOption:[],
        fileList:[],
        customList:[],
        selectList:[],
        selectList1:[],
        flag:false
      }
  	componentWillMount(){
  		this.getList();
      this.getType();//类型
      this.getRange();//范围
      this.getQuery();//关联信息
  	}
    getType=()=>{
      API.GET('/znd/v1/contract/type').then((res)=>{
        console.log(res);
        if(res.code === '000000'){
          this.setState({
            typeOption:res.data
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
          // tt.push({'key':'','value': '全部'})
          this.setState({
            rangeOption:tt
          })
        }else{
          message.error(res.msg);
        }
      })
    }

    getQuery=()=>{
      API.GET('/znd/v1/contract/relatedType').then((res)=>{
        console.log(res);
        if(res.code === '000000'){
          let tt =[];
          for (var key in res.data) {
              tt.push({'key':key,'value': res.data[key]});
          }
          this.setState({
            relateOption:tt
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
    API.POST('/znd/v1/contract/list',{key:this.state.searchName,enablePaging:true,type:this.state.type,range:this.state.range,pageNum:obj?obj:this.state.page,pageSize:this.state.pageSize}).then((res)=>{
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

 

  show=(obj)=>{
    this.setState({
      isShow:2,
      title:'查看客户',
      columns:{},
      processId:obj.processId
    })
    console.log(0);
    this.$WorkFlowRd2.getList(obj.processId);
    this.getDetail(obj.contractNo);
  }


  getDetail= async(applyId)=>{
    API.GET('/znd/v1/contract/apply/detail',{contractNo:applyId}).then((res)=>{
      if(res.code === '000000'){
        let datas =res.data;
        this.setState({
          columns:datas
        })
    }else{
        message.error(res.msg);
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


  handleselect =(e)=>{
    console.log(e);
    this.setState({
      type:e
    })
  }


  handleselectr =(e)=>{
    console.log(e);
    this.setState({
      range:e
    })
  }


  changeRelation=(e)=>{
    if(e=='none'){
      this.setState({
        flag:false
      })
    }else{
      this.setState({
        flag:true
      })
    }
  }

  resets =()=>{
    this.setState({
      type:'',
      searchName:'',
      range:''
    })
    setTimeout(()=>{
            this.getList();
        },0);
  }




  hdCancel =()=>{
    if(this.getQueryStr()){
      window.location.href = window.location.href.split("?")[0];
    }else{
      this.setState({
         isShow:1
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

      const handlePreview = async file => {
        window.open(file.response.data.url)
    };

      const types=[];
      if(this.state.typeOption.length>0){
        this.state.typeOption.map((d,j) =>{
          if(d.subType.length>0){
            types.push(
                  <Select.OptGroup key={j} label={d.name}>
                    {
                        d.subType.map((secondItem,y) =>(
                            <Select.Option key={`${j}${secondItem.code}`} value={secondItem.code}>{secondItem.name}</Select.Option>
                          )
                        )
                    }
                </Select.OptGroup>
              )
          }else{
            types.push(
                <Select.Option key={j} value={d.code}>{d.name}</Select.Option>
            )
          }
        })
      }


      const ranges=[];
      if( this.state.rangeOption.length>0){
        this.state.rangeOption.map((items,j) =>ranges.push(
          <Select.Option key={j} value={items.key}>{items.value}</Select.Option>
        ))
      }


      const relation=[];
      if( this.state.relateOption.length>0){
        this.state.relateOption.map((items,j) =>relation.push(
          <Select.Option key={j} value={items.key}>{items.value}</Select.Option>
        ))
      }


      let Project =[];
      if(this.state.projectList){
        this.state.projectList.map((d,i) => Project.push(
          <Select.Option key={d.relatedInfoId}>{d.relatedInfoName}</Select.Option>
        ));
      }




		return (
			<div className={`${styles.applyList}`}>
        <div  className={`${styles.card_container} ${this.state.isShow==1?styles.is_show:styles.is_hide}`}>
        <Card bordered={false} hoverable={false} className="common_cardStyle noHover">
             <Form layout="inline" className={styles.filterForm}>
                 <Col>
                     <Form.Item   >
                         <Input placeholder="请输入编号/对方单位查询" value={this.state.searchName} onChange={this.handleChange}  />
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="项目范围" >
                         <Select  value={this.state.range} style={{width:'150px'}} onChange={this.handleselectr} placeholder="请选择">
                            {ranges}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Form.Item label="合同类别" >
                         <Select  value={this.state.type} style={{width:'250px'}} onChange={this.handleselect} placeholder="请选择">
                            {types}
                         </Select>
                     </Form.Item>
                 </Col>
                 <Col>
                     <Button type="primary" className={`goldBtn`} onClick={() =>this.getList(1)}>查询</Button>
                     <Button type="primary" className={`defaultBtn`} onClick={() =>this.resets()}>重置</Button>
                 </Col>
                 {/* <Col style={{marginLeft:'auto'}}>
                     <Button type="primary" className={`goldBtn`} onClick={() =>this.addNew()}>新增</Button>
                 </Col> */}
             </Form>
           </Card>
           <Row className="DeptList" style={{margin:'0 20px 20px'}}>
     						<Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
                   <Table  rowKey={e => e.id}  scroll={{ x: 1500,}}  columns={this.state.list} dataSource={this.state.data}  pagination={paginationProps}/>
     						</Spin>
     				</Row>
       </div>

       <div className={`${styles.addOredit} ${this.state.isShow==2?styles.is_show:styles.is_hide}`}>
         <div className={styles.titles}>{this.state.title}</div>
          <ContractShow key={123123}  column={this.state.columns}/>
          <div className={styles.titles} style={{marginTop:20}}>审批记录</div>
          <Col span={24} ><WorkFlowRd onRef={ref => this.$WorkFlowRd2=ref}/></Col>
         <Col style={{textAlign:'center',margin:'40px'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:1})}}>关闭</Button></Col>
       </div>
     </div>
		)
  }
}

export default withRouter(ContractList)
