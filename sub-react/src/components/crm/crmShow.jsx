import React, {Component} from 'react'
import styles from '@assets/css/apply.module.scss';
import '@assets/css/public.scss'
class CrmShow extends Component {
	typeStr =(type)=>{
		switch (type) {
		  case 'PERSON':
			return '个人'
			break;
		  case 'COMPANY':
			return '有限公司'
			break;
		  case 'PARTNERSHIP':
			return '合伙企业'
			break;
		  case 'INDIVIDUAL_BUSINESS':
			return '个体工商户'
			break;
		}
	  }
	render(){
		const ot =this.props.column;
		const pt =this.props.workFlow;
    let tt =[];
	if(pt!=null&&pt.type=='CUSTOMER_NATURE_APPROVAL'){
		//性质变更
		tt.push(
			<table key={1} className={styles.tableStyle} >
				<tbody>
				 <tr>
				   <td className={styles.oddNum}>客户名称</td>
				   <td className={styles.contentTd}>{ot.name}</td>
				   <td className={styles.oddNum}>客户类型</td>
				   <td className={styles.contentTd}>{this.typeStr(ot.type)}</td>
				 </tr>
				 <tr>
				   <td className={styles.oddNum}>变更后客户性质</td>
				   <td className={styles.contentTd}>{ot.nature=='INTERNAL'?'内部客户':'外部客户'}</td>
				   <td className={styles.oddNum}>证件号</td>
				   <td className={styles.contentTd}>{ot.certNumber}</td>
				 </tr>
				 <tr>
				   <td className={styles.oddNum}>变更原因</td>
				   <td colSpan={3} className={styles.contentTd}>{pt.applyRemark}</td>
				 </tr>
				</tbody>
			</table>	 
		)
	}else{
		//普通审批
		if(ot.type == 'PERSON'){
			tt.push(
			  <table key={1} className={styles.tableStyle} >
				<tbody>
				 <tr>
				   <td className={styles.oddNum}>客户名称</td>
				   <td className={styles.contentTd}>{ot.name}</td>
				   <td className={styles.oddNum}>客户类型</td>
				   <td className={styles.contentTd}>{this.typeStr(ot.type)}</td>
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
				   <td className={styles.oddNum}>身份证附件</td>
				   <td className={styles.contentTd}>		 {
										  ot.certPath?(ot.certPath.split(',').map((it, i) =>
											 <a style={{marginRight:10}} target="_blank" className="goldLink"  href={it}>身份证({ot.name})</a>)):''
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
			}else if(ot.type=='COMPANY'||ot.type=='PARTNERSHIP'){
					tt.push(<table key={2} className={styles.tableStyle} >
				<tbody>
				<tr>
					<td className={styles.oddNum}>客户名称</td>
					<td className={styles.contentTd}>{ot.name}</td>
					<td className={styles.oddNum}>客户类型</td>
					<td className={styles.contentTd}>{this.typeStr(ot.type)}</td>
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
				   <td className={styles.oddNum}>{ot.type=='COMPANY'?'法人是否是实控人':'执行事务合伙人是委派代表'}</td>
				   <td className={styles.contentTd}>{ot.legalActualConsistent==1?'是':'否'}</td>
				 </tr>
				 <tr>
				   <td className={styles.oddNum}>{ot.type=='COMPANY'?'法人姓名':'执行事务合伙人'}</td>
				   <td className={styles.contentTd}>{ot.legalName}</td>
				   <td className={styles.oddNum}>{ot.type=='COMPANY'?'法人证件号':'执行事务合伙人证件号'}</td>
				   <td className={styles.contentTd}>{ot.legalIdNo}</td>
				 </tr>
				<tr className={`${ot.legalActualConsistent=='1'?styles.is_hide:''}`}>
					<td className={styles.oddNum}>{ot.type=='COMPANY'?'实控人姓名':'委派代表'}</td>
					<td className={styles.contentTd}>{ot.actualName}</td>
					<td className={styles.oddNum}>{ot.type=='COMPANY'?'实控人证件号':'委派代表证件号'}</td>
					<td className={styles.contentTd}>{ot.actualIdNo}</td>
				</tr>
				<tr>
					<td className={styles.oddNum}>联系人姓名</td>
					<td className={styles.contentTd}>{ot.relatedName}</td>
					<td className={styles.oddNum}>联系人电话</td>
					<td className={styles.contentTd}>{ot.relatedNumber}</td>
				</tr>
				<tr>
					<td className={styles.oddNum}>营业执照</td>
					<td className={styles.contentTd}>
						{
							ot.certPath?(ot.certPath.split(',').map((it, i) =>
							<a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>营业执照({ot.name})</a>)):''
						}
					</td>
					<td className={styles.oddNum}>{ot.type=='COMPANY'?'法人身份证附件':'执行事务合伙人证件附件'}</td>
					<td className={styles.contentTd}>
						{
							ot.legalPath?(ot.legalPath.split(',').map((it, i) =>
							<a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>证件({ot.legalName})</a>)):''
						}
					</td>
				</tr>
				<tr>
					<td className={`${ot.legalActualConsistent=='1'?styles.is_hide:''} ${styles.oddNum}`}>{ot.type=='COMPANY'?'实控人身份证附件':'委派代表证件附件'}</td>
					<td className={`${ot.legalActualConsistent=='1'?styles.is_hide:''} ${styles.contentTd}`}>
						{
							ot.actualPath?(ot.actualPath.split(',').map((it, i) =>
							<a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>证件({ot.actualName})</a>)):''
						}
					</td>
					<td className={styles.oddNum}>其他资料</td>
					<td className={styles.contentTd}>
						{
							ot.otherPath?(ot.otherPath.split(',').map((it, i) =>
							<a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>其他资料</a>)):''
						}
					</td>
					<td className={`${ot.legalActualConsistent=='1'?'':styles.is_hide} ${styles.oddNum}`}>是否为代理机构</td>
					<td  className={`${ot.legalActualConsistent=='1'?'':styles.is_hide} ${styles.contentTd}`}>{ot.agencyTag==1 ? '是' : '否'}</td>
				</tr>
				{
					ot.nature === 'EXTERNAL' && ot.legalActualConsistent !== '1' &&
					<tr>
						<td className={styles.oddNum}>是否为代理机构</td>
						<td className={styles.contentTd}>{ot.agencyTag==1 ? '是' : '否'}</td>
					</tr>
				}
				</tbody>
			  </table>)
			}else{
				tt.push(<table key={2} className={styles.tableStyle} >
					<tbody>
					<tr>
						<td className={styles.oddNum}>客户名称</td>
						<td className={styles.contentTd}>{ot.name}</td>
						<td className={styles.oddNum}>客户类型</td>
						<td className={styles.contentTd}>{this.typeStr(ot.type)}</td>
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
					 </tr>
					 <tr>
					   <td className={styles.oddNum}>经营者</td>
					   <td className={styles.contentTd}>{ot.legalName}</td>
					   <td className={styles.oddNum}>经营者证件号</td>
					   <td className={styles.contentTd}>{ot.legalIdNo}</td>
					 </tr>
					<tr>
						<td className={styles.oddNum}>联系人姓名</td>
						<td className={styles.contentTd}>{ot.relatedName}</td>
						<td className={styles.oddNum}>联系人电话</td>
						<td className={styles.contentTd}>{ot.relatedNumber}</td>
					</tr>
					<tr>
						<td className={styles.oddNum}>营业执照</td>
						<td className={styles.contentTd}>
							{
								ot.certPath?(ot.certPath.split(',').map((it, i) =>
								<a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>营业执照({ot.name})</a>)):''
							}
						</td>
						<td className={styles.oddNum}>经营者附件</td>
						<td className={styles.contentTd}>
							{
								ot.legalPath?(ot.legalPath.split(',').map((it, i) =>
								<a target="_blank" style={{marginRight:10}} className="goldLink"  href={it}>身份证({ot.legalName})</a>)):''
							}
						</td>
					</tr>
					<tr>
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
		let oo =[];
		if(pt!=null&&pt.type=='CUSTOMER_NATURE_APPROVAL'){

		}else{
			oo.push(
				<table className={`${styles.tableStyle}`}>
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
			)
		}

		let lawInfo = []
		let customerLawWrapper = ot.customerLawWrapper || {}
		if(customerLawWrapper){
			lawInfo.push(
				<div>
					<div className={`FromRow ${styles.titles}`}>律所信息</div>
					<table className={styles.tableStyle}>
						<tbody>
						<tr>
							<td className={styles.oddNum}>办公地址</td>
							<td className={styles.contentTd}>{customerLawWrapper.address}</td>
							<td className={styles.oddNum}>成立时间</td>
							<td className={styles.contentTd}>{this.typeStr(customerLawWrapper.establishTime)}</td>
						</tr>
						<tr>
							<td className={styles.oddNum}>执业律师人数</td>
							<td className={styles.contentTd}>{customerLawWrapper.lawyerNum}</td>
							<td className={styles.oddNum}>代理区域</td>
							<td className={styles.contentTd}>{customerLawWrapper.agencyArea}</td>
						</tr>
						<tr>
							<td className={styles.oddNum}>专业领域</td>
							<td colSpan={3} className={styles.contentTd}>{customerLawWrapper.majorRange}</td>
						</tr>
						<tr>
							<td className={styles.oddNum}>备注</td>
							<td colSpan={3} className={styles.contentTd}>{customerLawWrapper.remark}</td>
						</tr>
						</tbody>
					</table>
				</div>
			)
		}
		let lawyerList = [];
		if(ot.customerLawyerWrappers){
			ot.customerLawyerWrappers.map((item,i) =>{
				lawyerList.push(
					<tr  key={i}>
						<td>{item.name}</td>
						<td>{item.phone}</td>
						<td>{item.remark}</td>
					</tr>
				)
			})
		}else{
			lawyerList.push(
				<tr  key={1}>
					<td colSpan={3} style={{textAlign:'center'}}>暂无数据</td>
				</tr>
			)
		}
		let lawyerInfo = <table className={`${styles.tableStyle}`}>
			<tbody>
			<tr >
				<td colSpan={3} className={styles.tabTitle}>主办律师信息</td>
			</tr>
			<tr className={styles.titleLine}>
				<td>律师名称</td>
				<td>联系电话</td>
				<td>备注</td>
			</tr>
			{lawyerList}
			</tbody>
		</table>

		return (
			<div className={`${styles.applyList}`}>
				{tt}
				{
					ot.nature === 'EXTERNAL' && ot.agencyTag==1 && lawInfo
				}
				{
					ot.nature === 'EXTERNAL' && ot.agencyTag==1 && lawyerInfo
				}
				{oo}
			</div>
		)
  }
}

export default CrmShow
