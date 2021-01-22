import React, {Component} from 'react'
import {Row, Col, message, Spin, Button,Space,Pagination} from 'antd';
import styles from '@assets/css/workFlow.module.scss';
import '@assets/css/public.scss'
import * as API from '@/api/index'
class workFlowRd extends Component {
  state ={
    data:[],
    pageNum:1,
    total:1,
  }
  componentWillReceiveProps(){
    this.getList();
  }
  getList=()=> {//组件相关的状态对象
    if(this.props.processId=='' || this.props.processId==undefined) return
    API.POST('/znd/v1/approval/actual/record',{pageNum:this.state.pageNum,pageSize:10,enablePaging:true,processId:this.props.processId}).then((res)=>{
      if(res.code === '000000'){
        this.setState({
          total:res.data.total,
          data:res.data.list
        })
      }else{
          message.error(res.msg);
      }
    })
  }

	render(){
    let pp =[]
    this.state.data.map((item,index) =>{
      pp.push(
        <div key={index} className ={`${styles.box}`}>
          <div className={`${styles.operationName}`}>
            <div className={`${styles.circle}`}>{item.operatorName}</div>
            <div className={`${styles.roleName}`}>{item.roleName}</div>
            <div className={`${styles.line}`}></div>
          </div>
          <div className={`${styles.content}`}>
              <div className={`${styles.contentBox}`}>
                <div className={`${styles.left}`}>{item.taskName}</div>
                <div className={`${styles.left1}`}>{item.executeTime}</div>
                <div className={`${styles.right}`}>{item.operationTypeStr}</div>
              </div>
              <div className={`${styles.contentBox1}`}>
                <div className={`${styles.left}`}>审批说明：</div>
                <div className={`${styles.right}`}>{item.remark}</div>
              </div>
              <div className={`${styles.contentBox1}`}>
                <div className={`${styles.left}`}>附件名称：</div>
                <div>{item.operationExecuteInfoRecordList}</div>
              </div>
              <div className={`${styles.contentBox1}`}>
                <div className={`${styles.left}`}>资料名称：</div>
                <div>{item.operationExecuteInfoRecordList}</div>
              </div>
          </div>
        </div>
      )
    })

		return (
			<div className={`${styles.workFlowList}`} >
        <div className={`${styles.flowBox}`}>
          {pp}
        </div>
          <div className={`${styles.border}`}></div>
			</div>
		)
  }
}
export default workFlowRd
