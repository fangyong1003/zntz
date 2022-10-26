import React, {Component} from 'react'
import {Button, Modal} from 'antd';
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
import { filterQueryString } from '@public/'
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord.jsx'
class ContractShow extends Component {
  state={
    model:false
  }

  showCheck=()=>{
    this.$WorkFlowRd.getList(this.props.column.contractTransferApply.processId);
    this.setState({
      model:true,
    })
  }

  hdCancel=()=>{
    this.setState({
      model:false
    })
  }

	render(){
	const ot =this.props.column;
    let tt =[];


    let we=[];
    if(ot.weCustomerList){
      ot.weCustomerList.map((it, i) =>{
        if(i!=0){
          we.push(
            <span>、{it.customerName}</span>
          )
        }else{
          we.push(
            <span>{it.customerName}</span>
          )
        }
      }
    )
    }

    let other=[];
    if(ot.otherCustomerList){
      ot.otherCustomerList.map((it, i) =>{
        if(i!=0){
          other.push(
            <span>、{it.customerName}</span>
          )
        }else{
          other.push(
            <span>{it.customerName}</span>
          )
        }
      }
    )
    }
  
	tt.push(<table key={2} className={styles.tableStyle} >
        <tbody>
		 <tr>
            <td className={styles.oddNum}>标题</td>
            <td className={styles.contentTd}>{ot.title}</td>
            <td className={styles.oddNum}>发起人</td>
            <td className={styles.contentTd}>{ot.applyOperatorName}</td>
          </tr>
          <tr>
            <td className={styles.oddNum}>发起部门</td>
            <td className={styles.contentTd}>{ot.applyOperatorDeptName}</td>
            <td className={styles.oddNum}>发起单位</td>
            <td className={styles.contentTd}>{ot.applyOperatorCompanyName}</td>
          </tr>
         <tr>
           <td className={styles.oddNum}>项目范围</td>
           <td className={styles.contentTd}>{ot.rangeName}</td>
           <td className={styles.oddNum}>合同类别</td>
           <td className={styles.contentTd}>{ot.typeName}</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>我方单位</td>
           <td className={styles.contentTd}>
           {
						we
	    			}
           </td>
           <td className={styles.oddNum}>对方单位</td>
           <td className={styles.contentTd}>{
             other
	    			}</td>
         </tr>
		 <tr>
           <td className={styles.oddNum}>金额</td>
           <td className={styles.contentTd}>{ot.amount}</td>
           <td className={styles.oddNum}>合同期限</td>
            {
             ot.termTag==1?
            <td className={styles.contentTd}>{ot.termNum}{ot.termUnitName}</td>:
            <td className={styles.contentTd}>{ot.noTermRemark}</td>
            }
         </tr>
		 <tr>
           <td className={styles.oddNum}>合同预签订日期</td>
           <td className={styles.contentTd}>{ot.signTime}</td>
           <td className={styles.oddNum}>合同附件</td>
           <td className={styles.contentTd}>
			   {
						ot.contractFile?(ot.contractFile.split(',').map((it, i) =>
						<div><a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>{filterQueryString(it)}</a></div>)):''
				}</td>
         </tr>	
        <tr>
          <td className={styles.oddNum}>相关流程</td>
          <td className={styles.contentTd} colSpan="3">{ot.processName}</td>
        </tr>
        <tr>
          <td className={styles.oddNum}>申请说明</td>
          <td className={styles.contentTd} colSpan="3">{ot.processRemark}</td>
        </tr>	
        </tbody>
      </table>)



      const qq =[];
      if(ot.contractTransferApply){
        qq.push(
          <div>
          <div className={styles.titles} style={{marginTop:20,marginBottom:15}}>移交原件</div>
          <table key={3} className={styles.tableStyle} >
          <tbody>
                <tr>
                    <td className={styles.oddNum}>合同签订日期：</td>
                    <td className={styles.contentTd}>{ot.contractTransferApply.signTime}</td>
                    <td className={styles.oddNum}>移交原件时间：</td>
                    <td className={styles.contentTd}>{ot.contractTransferApply.transferTime}</td>
                  </tr>
                  <tr>
                    <td className={styles.oddNum}>审批记录：</td>
                    <td className={styles.contentTd} colSpan="3"><a className="goldLink"  onClick={this.showCheck}>查看</a></td>
                  </tr>
            </tbody>
            </table>
          </div>
  
        )
      }
     
		return (
			<div className={`${styles.applyList}`}>
				{tt}
        {qq}
        <Modal title="审批记录" className='modalShow' forceRender width={960} visible={this.state.model}  onCancel={this.hdCancel} footer={[
          <Button className="goldBtn" onClick={this.hdCancel}>关闭</Button>
      ]}>
        <WorkFlowRd onRef={ref => this.$WorkFlowRd=ref}/>
      </Modal>  
			</div>
		)
  }
}

export default ContractShow
