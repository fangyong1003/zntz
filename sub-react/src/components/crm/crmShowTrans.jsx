import React, {Component} from 'react'
import {Row, Col,Table, Button,Form,message } from 'antd';
import styles from '@assets/css/apply.module.scss';
import CrmShow from './crmShow.jsx'
import {tableStyleFun } from '@public/'
import * as API from '../../api/index'
import '@assets/css/public.scss'
class CrmTrans extends Component {
	state={
		list: [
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

          isShow:1,
          columns:{},
          title:''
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
            return '成功'
            break;
        }
      }

      // show=(obj)=>{
      //   this.getDetail(obj.customerNo);
      //   this.setState({
      //     isShow:2,
      //     title:'查看客户',
      //   })
      // } 

      getDetail= async(customerNo)=>{
        API.GET('/znd/v1/customer/apply/view',{customerNo:customerNo}).then((res)=>{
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

	render(){
		const ot =this.props.column;
		let addDom =[];
		addDom.push(
			<Row gutter={24} key={2}>
				<Col span={12} >
					<Form.Item  label="移交人"  className="labelWidth" >
						{ot.operatorName}
					</Form.Item>
				</Col>
				<Col span={12} >
					<Form.Item  label="接收人"  className="labelWidth" >
						{ot.targetOperatorName}
					</Form.Item>
				</Col>
				<Col span={24}>
					  <Form.Item className="labelWidth"  label="申请说明" >
					 	 {ot.processRemark}
					  </Form.Item>
				  </Col>
			</Row>
		)

		let tables =[];
		if(ot.pageWrapper){
			tables.push(<Table  rowKey={e => e.customerId} className="common_table" style={{width: '100%'}}   rowClassName={(record, index) => tableStyleFun(index)}  columns={this.state.list} dataSource={ot.pageWrapper.batchList}/>)
		}
		

		return (
			<div className={`${styles.applyList} ${this.state.isShow==1?styles.is_show:styles.is_hide}`}>
                    <Form
                        className="common_formStyle accountForm"
                    >
                    {addDom}
                    <Row className="DeptList" style={{margin:20}}>
                          {tables}
                    </Row>
                    </Form>
                 <div className={`${styles.addOredit} ${this.state.isShow==2?styles.is_show:styles.is_hide}`}>
                    <div className={styles.titles}>{this.state.title}</div>
                    <CrmShow column={this.state.columns}/>
                    <Col style={{textAlign:'center'}}><Button className="goldBtn" onClick={()=>{this.setState({isShow:0})}}>关闭</Button></Col>
                </div>
			</div>
		)
  }
}

export default CrmTrans
