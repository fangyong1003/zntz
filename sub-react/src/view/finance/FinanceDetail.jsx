import React, {Component} from 'react'
import { Button, Modal, message } from 'antd';
import { chineseStr, filterQueryString, formatDate } from '@public/'
import * as API from '@api/index'
import '@assets/css/public.scss'
export default class FinanceDetail extends Component {
    state = {
        visibles:false,
        warrantList:[],
    }
    projectChange = value => {
        if(value==''||value==undefined||value==null)return
		API.POST(`/${API.ApiPath}/v1/warrant/list`,{
            name:'',
            warrantType:'',
            status:'1',
            listType:'1',
			pageNum:1,
            pageSize:100,
            enablePaging:false,
            projectNo:value,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    warrantList:res.data.list||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    warrantList:[],
                })
			}
		})

    }
    lookWarrant = () => {
        this.projectChange(this.props.detailMsg.relatedInfoNo);
        this.setState({
            visibles:true
        })
    }
    closeRecords = () => {
        this.setState({
            visibles:false
        })
    }
    render(){
        const { detailMsg } = this.props;
        return(
            <div>
                <table className="commonTable">
                    <tbody>
                        <tr>
                            <td>标题</td>
                            <td>{detailMsg.title}</td>
                            <td>发起人</td>
                            <td>{detailMsg.applyOperatorName}</td>
                        </tr>
                        <tr>
                            <td>发起部门</td>
                            <td>{detailMsg.applyOperatorDeptName}</td>
                            <td>关联信息</td>
                            <td>{detailMsg.relatedType=='PROJECT'?'关联项目信息':'无关联信息'}</td>
                        </tr>
                        {
                            detailMsg.relatedType=='PROJECT'?
                            <tr>
                                <td>项目名称</td>
                                <td>{detailMsg.relatedInfoName}</td>
                                <td>担保品编号</td>
                                <td>
                                    <a className="goldLink" onClick={this.lookWarrant}>查看</a>
                                </td>
                            </tr>:null
                        }
                        <tr>
                            <td>用款类别</td>
                            <td>{detailMsg.typeStr}</td>
                            <td>用款日期</td>
                            <td>{formatDate(detailMsg.paymentTime)}</td>
                        </tr>
                        <tr>
                            <td>付款方式</td>
                            <td>{detailMsg.payType}</td>
                            <td>用款总金额（小写）</td>
                            <td>￥{detailMsg.totalAmount}元</td>
                        </tr>
                        <tr>
                            <td>用款总金额（大写）</td>
                            <td colSpan={3}>{chineseStr(detailMsg.totalAmount)}</td>
                        </tr>
                    </tbody>
                </table>
                <table className="common_table_Title">
                    <tbody>
                        <tr className="tabTitle">
                            <td colSpan={5}>收款账户信息</td>
                        </tr>
                        <tr>
                            <td>用款单位名称</td>
                            <td>收款单位名称</td>
                            <td>开户银行</td>
                            <td>账号</td>
                            <td>用款金额（元）</td>
                        </tr>
                        {
                            (detailMsg.detailList||[]).map(item=>
                            <tr key={item.id}>
                                <td key={item.id}>{item.expendCustomerName}</td>
                                <td key={item.id}>{item.incomeCustomerName}</td>
                                <td key={item.id}>{item.incomeBankName}</td>
                                <td key={item.id}>{item.incomeAccountNo}</td>
                                <td key={item.id}>￥{item.amount}</td>
                            </tr>)
                        }
                    </tbody>
                </table>
                <table className="commonTable">
                    <tbody>
                        <tr>
                            <td>用款凭证</td>
                            <td colSpan={3}>
                                {
                                    (detailMsg.voucher?detailMsg.voucher.split(','):[]).map(item=><div><Button type="link" href={item} target="blank" className="goldLink" key={item}>{filterQueryString(item)}</Button></div>)
                                }
                            </td>
                        </tr>
                        <tr>
                            <td>申请说明</td>
                            <td colSpan={3}>{detailMsg.applyRemark}</td>
                        </tr>
                    </tbody>
                </table>
                <Modal title="查看担保品" forceRender visible={this.state.visibles} style={{minWidth:'960px'}} onCancel={this.closeRecords}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeRecords}>关 闭</Button>,
                    ]}>
                    {
                        (this.state.warrantList||[]).map(element=><p key={element.warrantNo}><a className="goldLink" onClick={()=>this.props.warrantFun({warrantNo:element.warrantNo})} key={element.warrantNo}>{element.warrantNo}</a></p>)
                    }
                </Modal>
            </div>
        )
    }
}
