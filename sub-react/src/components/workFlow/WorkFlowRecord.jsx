import React, {Component} from 'react'
import {message, Pagination, Divider, Card } from 'antd';
import styles from '@assets/css/workFlow.module.scss';
import '@assets/css/public.scss'
import * as API from '@/api/index'
import { dateTime, filterQueryString } from '@public/'
class WorkFlowRecord extends Component {
	state ={
		data:[],
		pageNum:1,
		total:1,
		pageSize:10,
		processId:'',
	}
	componentDidMount(){
		this.props.onRef(this)
	}
	getList = processId => {//组件相关的状态对象
		if(processId=='' || processId==undefined) return
			this.setState({processId})
		API.POST(`/${API.ApiPath}/v1/approval/actual/record`,{
			pageNum:this.state.pageNum,
			pageSize:this.state.pageSize,
			enablePaging:true,
			processId:processId
		}).then((res)=>{
			if(res.code === '000000'){
				this.setState({
					total:res.data.total,
					data:res.data.list || [],
				})
			}else{
				message.error(res.msg);
			}
		})
	}
	changes=(page,pageSize)=>{
		this.setState({
			pageNum:page
		},()=>this.getList(this.state.processId))
	}
	render(){
		const isHaveReportAuth = authNameStr => {
			const authStorageStr = JSON.stringify(window.localStorage.getItem('mockroute')||'');
			let isAuth = authStorageStr?authStorageStr.includes(authNameStr):false;
			return isAuth;
		}
		let RecordContent =[]
		this.state.data.map((item,index) =>{
			RecordContent.push(
				<div key={index} className ={`${styles.box}`}>
					<div className={`${styles.operationName}`}>
						<div className={`${styles.circle}`}>{item.operatorName}</div>
						<div className={`${styles.roleName}`}>{item.roleName}</div>
						<div className={`${styles.line} ${this.state.data.length==index+1?styles.cw:''}`}></div>
					</div>
					<div className={`${styles.content}`}>
						<div className={`${styles.contentBox}`}>
							<div className={`${styles.left}`}>{item.taskName}</div>
							<div className={`${styles.right} ${(item.operationType=='NOT_PASS'||item.operationType=='GO_BACK'||item.operationType=='ONE_VETO'||item.operationType=='STOP')?styles.redText:(item.operationType=='END'?styles.al:styles.wait)}`}>{item.operationTypeStr}</div>
						</div>
						<div className={`${styles.contentBox1} ${item.executeType!='SUBMIT_APPROVAL'?styles.is_show:styles.is_hide}`}>
							<div className={`${styles.left} ${item.operationType!='END'&&item.operationType!='STOP'?styles.is_show:styles.is_hide}`}>审批说明：</div>
							<div className={`${styles.left}  ${item.operationType=='STOP'?styles.is_show:styles.is_hide}`}>中止原因：</div>
							<div className={`${styles.right}`}>{item.remark}</div>
							<div className={`${styles.left1}`}>{dateTime(item.executeTime)}</div>
						</div>
						<div className={`${styles.contentBox1} ${item.executeType=='SUBMIT_APPROVAL'?styles.is_show:styles.is_hide}`}>
							<div className={`${styles.left}`}>申请说明：</div>
							<div className={`${styles.right}`}>{item.remark}</div>
							<div className={`${styles.left1}`}>{dateTime(item.executeTime)}</div>
						</div>
						{
						item.operationExecuteInfoRecordList?item.operationExecuteInfoRecordList.map((column,j) => {
							if(column.dataType=='FILE'){
								if(column.dataName.includes('审查报告')){
									return ( isHaveReportAuth('审查报告')?
										<div key={j} className={`${styles.contentBox1}`}>
											<div className={`${styles.left}`}>{column.dataName}:</div>
											<div>
												{
													column.dataVal!=''?column.dataVal.split(',').map((third,x)=><div><a target="blank" className="goldLink" href={third} key={x}>{filterQueryString(third)}</a></div>):''
												}
											</div>
										</div>:null
									)
								}else{
									return (
										<div key={j} className={`${styles.contentBox1}`}>
											<div className={`${styles.left}`}>{column.dataName}:</div>
											<div>
												{
												column.dataVal!=''?column.dataVal.split(',').map((third,x)=><div><a target="blank" className="goldLink" href={third} key={x}>{filterQueryString(third)}</a></div>):''
												}
											</div>
										</div>
									)
								}
							}else{
								return(
									<div key={j} className={`${styles.contentBox1}`}>
										<div className={`${styles.left}`}>{column.dataName}:</div>
										<div>{column.dataVal}</div>
									</div>)
								}
							}):''
						}
						{
							item.operationRecordForwardInfoList?
							<Card bordered={false} bodyStyle={{width:"100%",paddingLeft:'20px',fontSize:'12px',marginTop:'10px',background:'rgb(249,249,249)'}}>
								{
									(item.operationRecordForwardInfoList||[]).map(element=><>
										<p style={{display:'flex',justifyContent:'space-between'}}>
											<span style={{color:''}}>{element.operatorName} 转发 {element.targetUserName}</span>
											<span style={{color:'#999'}}>{dateTime(element.forwardTime)}</span>
										</p>
										<Divider></Divider>
										<p style={{color:'#999'}}>转发原因：{element.forwardTitle}</p>
										{
											element.forwardReply!=''?<>
												<p style={{display:'flex',justifyContent:'space-between'}}>
													<span>{element.targetUserName} 回复 {element.operatorName}</span>
													<span style={{color:'#999'}}>{dateTime(element.executeTime)}</span>
												</p>
												<Divider></Divider>
												<p style={{color:'#999'}}>回复意见：{element.forwardReply}</p>
											</>:null
										}
									</>
									)
								}
							</Card>:null
						}
					</div>
				</div>
			)
		})
		return (
			<div style={{marginBottom:45}}>
				<div className={`${styles.workFlowList}`} >
					<div className={`${styles.flowBox}`}>{RecordContent}</div>
					<div className={`${styles.border}`}></div>
				</div>
				<Pagination defaultCurrent={1} total={this.state.total} pageSize={this.state.pageSize} onChange={this.changes} style={{float:'right',marginTop:'20px'}}/>
			</div>
		)
	}
}
export default WorkFlowRecord
