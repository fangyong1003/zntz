import React, {Component} from 'react'
import {Row, Col,  Divider, Card } from 'antd';
import { authUrl } from '@public/'
import { withRouter } from 'react-router-dom'
class CreateWorkflow extends Component {
	routerGo = type => {
		switch(Number(type)){
			case 1:// 用款
				this.props.history.push({
					pathname:'/finance/financeapply',
					search:'?visible=show&type=2'
				});
				break
			case 2:// 还款
				authUrl('/project/apply',this.props)
				break
			case 3:// 合同
				this.props.history.push({
					pathname:'/contract/apply',
					search:'?visible=show&type=2'
				});
				break
			case 4:// 项目
				this.props.history.push({
					pathname:'/project/apply',
					search:'?visible=show'
				});
				break
			case 5:// 新增客户改为回到列表
				// this.props.history.push({
				// 	pathname:'/crm/apply',
				// 	search:'?visible=show&type=1'
				// });
				authUrl('/crm/apply',this.props,'?visible=show&type=1')
				break
			case 6:// 客户移交
				this.props.history.push({
					pathname:'/crm/transferCrm',
					search:'?visible=show'
				});
				break
			case 7:// 客户性质变更
				this.props.history.push({
					pathname:'/crm/apply',
					search:'?visible=show&type=2'
				});
				break
		}
	}
	render(){
		return (
			<div style={{padding:'20px'}}>
				<Row gutter={{ xs: 8, sm: 16, md: 24, lg: 32 }}>
					<Col span={6}>
						<Card type="inner" title={<span style={{fontSize:'16px',fontWeight:'bold'}}>财务审批类</span>}>
							<p style={{fontSize:'14px',color:'#7B7D86',cursor:'pointer'}}>
								<span style={{display:'inline-block',width:0,height:0,borderTop:'5px solid transparent',borderBottom:'5px solid transparent',borderLeft:'6px solid #BA9152',marginRight:'10px'}}></span>
								<span onClick={()=>this.routerGo(1)}>申请用款</span>
							</p>
							<Divider dashed/>
							<p style={{fontSize:'14px',color:'#7B7D86',cursor:'pointer'}}>
								<span style={{display:'inline-block',width:0,height:0,borderTop:'5px solid transparent',borderBottom:'5px solid transparent',borderLeft:'6px solid #BA9152',marginRight:'10px'}}></span>
								<span onClick={()=>this.routerGo(2)}>发起还款</span>
							</p>
				
						</Card>
					</Col>
					<Col span={6}>
						<Card type="inner" title={<span style={{fontSize:'16px',fontWeight:'bold'}}>企管审批类</span>}>
							<p style={{fontSize:'14px',color:'#7B7D86',cursor:'pointer'}}>
								<span style={{display:'inline-block',width:0,height:0,borderTop:'5px solid transparent',borderBottom:'5px solid transparent',borderLeft:'6px solid #BA9152',marginRight:'10px'}}></span>
								<span onClick={()=>this.routerGo(3)}>合同评审</span>
							</p>
						</Card>
					</Col>
					<Col span={6}>
						<Card type="inner" title={<span style={{fontSize:'16px',fontWeight:'bold'}}>项目审批类</span>}>
							<p style={{fontSize:'14px',color:'#7B7D86',cursor:'pointer'}}>
								<span style={{display:'inline-block',width:0,height:0,borderTop:'5px solid transparent',borderBottom:'5px solid transparent',borderLeft:'6px solid #BA9152',marginRight:'10px'}}></span>
								<span onClick={()=>this.routerGo(4)}>新建项目</span>
							</p>
						</Card>
					</Col>
					<Col span={6}>
						<Card type="inner" title={<span style={{fontSize:'16px',fontWeight:'bold'}}>客户审批类</span>}>
							<p style={{fontSize:'14px',color:'#7B7D86',cursor:'pointer'}}>
								<span style={{display:'inline-block',width:0,height:0,borderTop:'5px solid transparent',borderBottom:'5px solid transparent',borderLeft:'6px solid #BA9152',marginRight:'10px'}}></span>
								<span onClick={()=>this.routerGo(5)}>新建客户</span>
							</p>
							<Divider dashed/>
							<p style={{fontSize:'14px',color:'#7B7D86',cursor:'pointer'}}>
								<span style={{display:'inline-block',width:0,height:0,borderTop:'5px solid transparent',borderBottom:'5px solid transparent',borderLeft:'6px solid #BA9152',marginRight:'10px'}}></span>
								<span onClick={()=>this.routerGo(6)}>移交客户</span>
							</p>
							<Divider dashed/>
							<p style={{fontSize:'14px',color:'#7B7D86',cursor:'pointer'}}>
								<span style={{display:'inline-block',width:0,height:0,borderTop:'5px solid transparent',borderBottom:'5px solid transparent',borderLeft:'6px solid #BA9152',marginRight:'10px'}}></span>
								<span onClick={()=>this.routerGo(7)}>变更客户性质</span>
							</p>
							<Divider dashed/>
						</Card>
					</Col>
				</Row>
			</div>
		)
    }
}
export default withRouter(CreateWorkflow)
