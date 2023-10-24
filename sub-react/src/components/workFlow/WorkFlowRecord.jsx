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
		procInstId:'',
	}
	componentDidMount(){
		this.props.onRef(this)
	}
	getList = procInstId => {//组件相关的状态对象
		if(procInstId=='' || procInstId==undefined) 
			return this.setState({procInstId})
		API.POST(`/common/v1/workflow/task/record`,{
			pageNum:this.state.pageNum,
			pageSize:this.state.pageSize,
			enablePaging:true,
			procInstId:procInstId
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
		},()=>this.getList(this.state.procInstId))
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
						<div className={`${styles.circle}`}>{item.assigneeName}</div>
						<div className={`${styles.roleName}`}>{item.assignGroupName}</div>
						<div className={`${styles.line} ${this.state.data.length==index+1?styles.cw:''}`}></div>
					</div>
					<div className={`${styles.content}`}>
						<div className={`${styles.contentBox}`}>
							<div className={`${styles.left}`}>{item.taskName}</div>
							<div className={`${styles.right} ${(item.taskResult=='pass'||item.taskResult=='back'||item.taskResult=='ONE_VETO'||item.taskResult=='stop')?styles.redText:(item.taskResult=='END'?styles.al:styles.wait)}`}>{item.resultDesc}</div>
						</div>
						<div className={`${styles.contentBox1} ${item.executeType!='SUBMIT_APPROVAL'?styles.is_show:styles.is_hide}`}>
							{/* <div className={`${styles.left} ${item.operationType!='END'&&item.operationType!='STOP'?styles.is_show:styles.is_hide}`}>审批说明：</div>
							<div className={`${styles.left}  ${item.operationType=='STOP'?styles.is_show:styles.is_hide}`}>中止原因：</div> */}
							<div className={`${styles.right}`} dangerouslySetInnerHTML = {{ __html: item.remark }}></div>
							<div className={`${styles.left1}`}>{item.endTime}</div>
						</div>
						<div className={`${styles.contentBox1} ${item.executeType=='SUBMIT_APPROVAL'?styles.is_show:styles.is_hide}`}>
							{/* <div className={`${styles.left}`}>申请说明：</div> */}
							<div className={`${styles.right}`} dangerouslySetInnerHTML = {{ __html: item.remark }}></div>
							<div className={`${styles.left1}`}>{item.endTime}</div>
						</div>
						{
						item.formElementList?item.formElementList.map((column,j) => {
							if(column.dataType=='file'){
								if(column.dataName.includes('审查报告')){
									return ( isHaveReportAuth('审查报告')?
										<div key={j} className={`${styles.contentBox1}`}>
											<div className={`${styles.left}`}>{column.dataName}:</div>
											<div>
												{
													column.value!=''?column.value.split(',').map((third,x)=><div><a target="blank" className="goldLink" href={third} key={x}>{filterQueryString(third)}</a></div>):''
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
												column.value!=''?column.value.split(',').map((third,x)=><div><a target="blank" className="goldLink" href={third} key={x}>{filterQueryString(third)}</a></div>):''
												}
											</div>
										</div>
									)
								}
							}else{
								return(
									<div key={j} className={`${styles.contentBox1}`}>
										<div className={`${styles.left}`}>{column.dataName}:</div>
										<div>{column.value}</div>
									</div>)
								}
							}):''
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
