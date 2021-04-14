import React, {Component} from 'react'
import {Row, Col,Table, Spin,Form, } from 'antd';
import styles from '@assets/css/apply.module.scss';
import {tableStyleFun } from '@public/'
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
			<div className={`${styles.applyList}`}>
				<div className={styles.titles}>查看移交客户</div>
                    <Form
                        className="common_formStyle accountForm"
                    >
                    {addDom}
                    <Row className="DeptList" style={{margin:20}}>
                          {tables}
                    </Row>
                    </Form>
			</div>
		)
  }
}

export default CrmTrans
