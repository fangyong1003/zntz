import React, {Component} from 'react'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
class ContractShowcheck extends Component {
	render(){
	const ot =this.props.column;
    let tt =[];
  
	tt.push(<table key={2} className={styles.tableStyle} >
        <tbody>
		 <tr>
            <td className={styles.oddNum}>编号</td>
            <td className={styles.contentTd}>{ot.contractNo}</td>
            <td className={styles.oddNum}>合同申请标题</td>
            <td className={styles.contentTd}>{ot.contractProcessName}</td>
          </tr>
          <tr>
            <td className={styles.oddNum}>合同发起人</td>
            <td className={styles.contentTd}>{ot.contractApplyOperatorName}</td>
            <td className={styles.oddNum}>合同金额</td>
            <td className={styles.contentTd}>{ot.amount}元</td>
          </tr>
         <tr>
           <td className={styles.oddNum}>合同履行状况</td>
           <td className={styles.contentTd}>{ot.statusName}</td>
           <td className={styles.oddNum}>签订日期</td>
           <td className={styles.contentTd}>{ot.signTime}</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>合同期限</td>
           <td className={styles.contentTd}>{ot.termNum}{ot.termUnitName}</td>
           <td className={styles.oddNum}>合同附件</td>
           <td className={styles.contentTd}>
			   {
						ot.contractFile?(ot.contractFile.split(',').map((it, i) =>
						<a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>合同附件</a>)):''
				}</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>我方单位</td>
           <td className={styles.contentTd}>
           {
						ot.weCustomerNoList?(ot.weCustomerNoList.map((it, i) =>
						<span>{it.customerName}</span>)):''
	    			}
           </td>
           <td className={styles.oddNum}>对方单位</td>
           <td className={styles.contentTd}>{
						ot.otherCustomerNoList?(ot.otherCustomerNoList.map((it, i) =>
						<span>{it.customerName}</span>)):''
	    			}</td>
         </tr>
		     <tr>
           <td className={styles.oddNum}>合同主要内容</td>
           <td className={styles.contentTd}>{ot.contractContent}</td>
         </tr>		
         <tr>
           <td className={styles.oddNum}>增信措施</td>
           <td className={styles.contentTd}>{ot.creditMethod}</td>
         </tr>	
		 <tr>
           <td className={styles.oddNum}>备注</td>
           <td className={styles.contentTd}>{ot.remark}</td>
    
         </tr>	
        </tbody>
      </table>)
		return (
			<div className={`${styles.applyList}`}>
				{tt}
			</div>
		)
  }
}

export default ContractShowcheck
