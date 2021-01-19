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
           <td>{ot.name}</td>
           <td className={styles.oddNum}>客户类型</td>
           <td>{ot.type=='PERSON'?'个人':'企业'}</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>客户性质</td>
           <td>{ot.nature=='INTERNAL'?'内部客户':'外部客户'}</td>
           <td className={styles.oddNum}>证件类型</td>
           <td>{ot.type=='PERSON'?'身份证':'社会信用代码'}</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>证件号</td>
           <td>{ot.certNumber}</td>
           <td className={styles.oddNum}>手机号码</td>
           <td>{ot.phoneNumber}</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>座机号</td>
           <td>{ot.seatNumber}</td>
           <td className={styles.oddNum}>身份证</td>
           <td><a target="_blank" className="goldLink"  href={ot.certPath}>{ot.name}身份证</a></td>
         </tr>
         <tr>
           <td className={styles.oddNum}>其他资料</td>
           <td colSpan={3} ><a target="_blank" className="goldLink"  href={ot.otherPath}>{ot.name}其他资料</a></td>
         </tr>

        </tbody>
      </table>
    )
    }else{
			tt.push(<table key={2} className={styles.tableStyle} >
        <tbody>
					<tr>
            <td className={styles.oddNum}>客户名称</td>
            <td>{ot.name}</td>
            <td className={styles.oddNum}>客户类型</td>
            <td>{ot.type=='PERSON'?'个人':'企业'}</td>
          </tr>
          <tr>
            <td className={styles.oddNum}>客户性质</td>
            <td>{ot.nature=='INTERNAL'?'内部客户':'外部客户'}</td>
            <td className={styles.oddNum}>证件类型</td>
            <td>{ot.type=='PERSON'?'身份证':'社会信用代码'}</td>
          </tr>
         <tr>
           <td className={styles.oddNum}>证件号</td>
           <td>{ot.certNumber}</td>
           <td className={styles.oddNum}>法人是否是实控人</td>
           <td>{ot.legalActualConsistent==1?'是':'否'}</td>
         </tr>
         <tr>
           <td className={styles.oddNum}>法人姓名</td>
           <td>{ot.legalName}</td>
           <td className={styles.oddNum}>法人身份证</td>
           <td>{ot.legalIdNo}</td>
         </tr>
				 <tr>
					 <td className={styles.oddNum}>实控人姓名</td>
					 <td>{ot.actualName}</td>
					 <td className={styles.oddNum}>实控人身份证</td>
					 <td>{ot.actualIdNo}</td>
				 </tr>
				 <tr>
					 <td className={styles.oddNum}>联系人姓名</td>
					 <td>{ot.relatedName}</td>
					 <td className={styles.oddNum}>联系人电话</td>
					 <td>{ot.relatedIdNo}</td>
				 </tr>
				 <tr>
					 <td className={styles.oddNum}>营业执照</td>
					 <td><a target="_blank" className="goldLink"  href={ot.certPath}>{ot.certPath}营业执照</a></td>
					 <td className={styles.oddNum}>法人身份证</td>
					 <td><a target="_blank" className="goldLink"  href={ot.legalPath}>{ot.legalName}身份证</a></td>
				 </tr>
				 <tr>
					 <td className={styles.oddNum}>实控人身份证</td>
					 <td><a target="_blank" className="goldLink"  href={ot.actualPath}>{ot.actualName}身份证</a></td>
					 <td className={styles.oddNum}>其他资料</td>
					 <td><a target="_blank" className="goldLink"  href={ot.otherPath}>{ot.name}其他资料</a></td>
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
						<td>{item.bankNo}</td>
						<td>{item.bankName}</td>
						<td>{item.bankAccountNo}</td>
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
            <tr>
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
