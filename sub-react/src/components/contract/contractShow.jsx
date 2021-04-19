import React, {Component} from 'react'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
class ContractShow extends Component {
	render(){
	const ot =this.props.column;
    let tt =[];
  
	tt.push(<table key={2} className={styles.tableStyle} >
        <tbody>
		 <tr>
            <td className={styles.oddNum}>标题</td>
            <td className={styles.contentTd}>{ot.name}</td>
            <td className={styles.oddNum}>发起人</td>
            <td className={styles.contentTd}>{ot.type=='PERSON'?'个人':'企业'}</td>
          </tr>
          <tr>
            <td className={styles.oddNum}>发起部门</td>
            <td className={styles.contentTd}>{ot.nature=='INTERNAL'?'内部客户':'外部客户'}</td>
            <td className={styles.oddNum}>发起单位</td>
            <td className={styles.contentTd}>{ot.type=='PERSON'?'身份证':'社会信用代码'}</td>
          </tr>
         <tr>
           <td className={styles.oddNum}>项目范围</td>
           <td className={styles.contentTd}>{ot.certNumber}</td>
           <td className={styles.oddNum}>合同类别</td>
           <td className={styles.contentTd}>{ot.legalActualConsistent==1?'是':'否'}</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>我方单位</td>
           <td className={styles.contentTd}>{ot.legalName}</td>
           <td className={styles.oddNum}>对方单位</td>
           <td className={styles.contentTd}>{ot.legalIdNo}</td>
         </tr>
		 <tr>
           <td className={styles.oddNum}>金额</td>
           <td className={styles.contentTd}>{ot.legalName}</td>
           <td className={styles.oddNum}>合同期限</td>
           <td className={styles.contentTd}>{ot.legalIdNo}</td>
         </tr>		
		 <tr>
           <td className={styles.oddNum}>合同预签订日期</td>
           <td className={styles.contentTd}>{ot.legalName}</td>
           <td className={styles.oddNum}>合同附件</td>
           <td className={styles.contentTd}>
			   {
						ot.otherPath?(ot.otherPath.split(',').map((it, i) =>
						<a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>其他资料</a>)):''
				}</td>
         </tr>	
		<tr>
			<td className={styles.oddNum}>相关流程</td>
			<td className={styles.contentTd} ></td>
		</tr>
		<tr>
			<td className={styles.oddNum}>相关流程</td>
			<td className={styles.contentTd} ></td>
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

export default ContractShow
