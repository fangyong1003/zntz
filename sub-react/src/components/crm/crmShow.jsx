import React, {Component} from 'react'
import {Row, Col,Table, message, Spin, Button, Modal, Card,Form, Input,Space,Pagination,Select} from 'antd';
import {observer} from 'mobx-react'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
class CrmShow extends Component {
	render(){
		const ot =this.props.column;
    let tt =[];
    if(ot.type == 'PERSON'){
    tt.push(
      <table key={1} className={styles.tableStyle} >
        <tbody>
         <tr>
           <td className={styles.oddNum}>客户名称</td>
           <td className={styles.contentTd}>{ot.name}</td>
           <td className={styles.oddNum}>客户类型</td>
           <td className={styles.contentTd}>{ot.type=='PERSON'?'个人':'企业'}</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>客户性质</td>
           <td className={styles.contentTd}>{ot.nature=='INTERNAL'?'内部客户':'外部客户'}</td>
           <td className={styles.oddNum}>证件类型</td>
           <td className={styles.contentTd}>{ot.type=='PERSON'?'身份证':'社会信用代码'}</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>证件号</td>
           <td className={styles.contentTd}>{ot.certNumber}</td>
           <td className={styles.oddNum}>手机号码</td>
           <td className={styles.contentTd}>{ot.phoneNumber}</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>座机号</td>
           <td className={styles.contentTd}>{ot.seatNumber}</td>
           <td className={styles.oddNum}>身份证</td>
           <td className={styles.contentTd}>		 {
	 							 ot.certPath?(ot.certPath.split(',').map((it, i) =>
	 								<a style={{marginRight:10}} target="_blank" className="goldLink"  href={it}>身份证</a>)):''
	 						 }</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>其他资料</td>
           <td colSpan={3} > {
							ot.otherPath?(ot.otherPath.split(',').map((it, i) =>
							 <a style={{marginRight:10}} target="_blank" className="goldLink"  href={it}>其他资料</a>)):''
						}</td>
         </tr>

        </tbody>
      </table>
    )
    }else{
			tt.push(<table key={2} className={styles.tableStyle} >
        <tbody>
					<tr>
            <td className={styles.oddNum}>客户名称</td>
            <td className={styles.contentTd}>{ot.name}</td>
            <td className={styles.oddNum}>客户类型</td>
            <td className={styles.contentTd}>{ot.type=='PERSON'?'个人':'企业'}</td>
          </tr>
          <tr>
            <td className={styles.oddNum}>客户性质</td>
            <td className={styles.contentTd}>{ot.nature=='INTERNAL'?'内部客户':'外部客户'}</td>
            <td className={styles.oddNum}>证件类型</td>
            <td className={styles.contentTd}>{ot.type=='PERSON'?'身份证':'社会信用代码'}</td>
          </tr>
         <tr>
           <td className={styles.oddNum}>证件号</td>
           <td className={styles.contentTd}>{ot.certNumber}</td>
           <td className={styles.oddNum}>法人是否是实控人</td>
           <td className={styles.contentTd}>{ot.legalActualConsistent==1?'是':'否'}</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>法人姓名</td>
           <td className={styles.contentTd}>{ot.legalName}</td>
           <td className={styles.oddNum}>法人身份证</td>
           <td className={styles.contentTd}>{ot.legalIdNo}</td>
         </tr>
				 <tr className={`${ot.legalActualConsistent=='1'?styles.is_hide:''}`}>
					 <td className={styles.oddNum}>实控人姓名</td>
					 <td className={styles.contentTd}>{ot.actualName}</td>
					 <td className={styles.oddNum}>实控人身份证</td>
					 <td className={styles.contentTd}>{ot.actualIdNo}</td>
				 </tr>
				 <tr>
					 <td className={styles.oddNum}>联系人姓名</td>
					 <td className={styles.contentTd}>{ot.relatedName}</td>
					 <td className={styles.oddNum}>联系人电话</td>
					 <td className={styles.contentTd}>{ot.relatedIdNo}</td>
				 </tr>
				 <tr>
					 <td className={styles.oddNum}>营业执照</td>
					 <td className={styles.contentTd}>
						 {
							 ot.certPath?(ot.certPath.split(',').map((it, i) =>
								<a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>营业执照</a>)):''
						 }
				 </td>
					 <td className={styles.oddNum}>法人身份证</td>
					 <td className={styles.contentTd}>
						 {
							 ot.legalPath?(ot.legalPath.split(',').map((it, i) =>
								<a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>身份证</a>)):''
						 }
						</td>
				 </tr>
				 <tr>
					 <td className={`${ot.legalActualConsistent=='1'?styles.is_hide:''} ${styles.oddNum}`}>实控人身份证</td>
					 <td className={`${ot.legalActualConsistent=='1'?styles.is_hide:''} ${styles.contentTd}`}>
						 {
							 ot.actualPath?(ot.actualPath.split(',').map((it, i) =>
								<a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>身份证</a>)):''
						 }
						</td>
					 <td className={styles.oddNum}>其他资料</td>
					 <td className={styles.contentTd}>
						 {
							 ot.otherPath?(ot.otherPath.split(',').map((it, i) =>
								<a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>其他资料</a>)):''
						 }
						</td>
				 </tr>
        </tbody>
      </table>)
    }

		let pp =[];
		if(ot.customerBankApplyWrappers){
		ot.customerBankApplyWrappers.map((item,i) =>{
				pp.push(
					<tr  key={i}>
						<td>{item.bankAccountName}</td>
						<td>{item.bankAccountNo}</td>
						<td>{item.bankName}</td>
						<td>{item.bankNo}</td>
					</tr>
				)
			})
		}else{
			pp.push(
				<tr  key={1}>
					<td colSpan={4} style={{textAlign:'center'}}>暂无数据</td>
				</tr>
			)
		}

		return (
			<div className={`${styles.applyList}`}>
				{tt}
				<table className={styles.tableStyle}>
           <tbody>
             <tr >
                <td colSpan={4} className={styles.tabTitle}>银行账户信息</td>
            </tr>
            <tr className={styles.titleLine}>
                <td>户名</td>
                <td>银行账号</td>
                <td>开户名称</td>
                <td>开户行号</td>
            </tr>
            {pp}
           </tbody>
         </table>
			</div>
		)
  }
}

export default CrmShow
