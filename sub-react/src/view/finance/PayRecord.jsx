import React, {Component} from 'react'
import { Pagination} from 'antd';
import styles from '@assets/css/workFlow.module.scss';
import { dateTime } from '@public/'
import '@assets/css/public.scss'
class PayRecord extends Component {
  state ={
    data:[],
    pageNum:1,
    total:1,
    pageSize:10,
  }

  changes=(page,pageSize)=>{
    this.setState({
        pageNum:page
    })
  }

	render(){
    let pp =[];
    (this.props.recordList||[]).map((item,index) =>{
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
                <div className={`${styles.left1}`}>{dateTime(item.executeTime)}</div>
                <div className={`${styles.right} ${(item.operationType=='NOT_PASS'||item.operationType=='GO_BACK'||item.operationType=='ONE_VETO'||item.operationType=='STOP')?styles.redText:item.operationType=='END'?styles.al:styles.wait}`}>{item.operationTypeStr}</div>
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
      <div style={{paddingBottom:'50px'}}>
			<div className={`${styles.workFlowList}`} >
        <div className={`${styles.flowBox}`}>
          {pp}
        </div>
          <div className={`${styles.border}`}></div>
			</div>
      <Pagination defaultCurrent={1} total={this.state.total} pageSize={this.state.pageSize} onChange={this.changes} style={{float:'right',marginTop:'20px'}}/>
    </div>
		)
  }
}
export default PayRecord
