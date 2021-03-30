import React, {Component} from 'react'
import { Button, Modal, Tooltip } from 'antd';
import PayRecord from '@view/finance/PayRecord.jsx'
import { filterQueryString } from '@public/'
import * as API from '@api/index'
import '@assets/css/public.scss'
export default class PayDetail extends Component {
    state={
        visible:false,
        pathUrl:[],
    }
    UNSAFE_componentWillReceiveProps(){
        this.setState({
            pathUrl:[]
        },()=>{
            (this.props.detailMsg.detailList||[]).forEach((element,index) => {
                if(element.expenseFilePath!=''&&element.expenseFilePath!=undefined){
                    this.state.pathUrl[index] = element.expenseFilePath;
                }else{
                    this.state.pathUrl[index] = '';
                }
            });
            this.setState({pathUrl:this.state.pathUrl})
        })
    }
    openRecord = () => {
        this.setState({
            visible:true
        })
    }
    closeRecord = () => {
        this.setState({
            visible:false
        })
    }
    reCreatePath = (record,index) => {
        const { detailMsg } = this.props;
        API.GET(`/${API.ApiPath}/v1/finance/payment/regenerate/file`,{paymentId:detailMsg.id,paymentDetailId:record.id}).then(res=>{
            if(res.code=='000000'){
                this.state.pathUrl[index] = res.data
                this.setState({
                    pathUrl:this.state.pathUrl,
                })
            }else{
                this.setState({
                    pathUrl:this.state.pathUrl,
                })
            }
        })
    }
    render(){
        const { detailMsg } = this.props;
        const self = this;
        const user = JSON.parse(window.localStorage.getItem('user'));
        const UrlPath = props => {
            const { url, index } = props;
            if(url.payStatus==0){//支付中
                return null
            }else{//支付返回结果
                return(
                    url.payStatus==2?<>{//支付成功
                        self.state.pathUrl[index]!==''&&self.state.pathUrl[index]!==undefined?
                        <Button type="link" className="goldLink" href={self.state.pathUrl[index]} download={self.state.pathUrl[index]} target="blank">导出</Button>
                        :<Button type="link" className="goldLink" onClick={()=>this.reCreatePath(url,index)}>生成</Button>
                    }
                    </>://支付失败
                    <Tooltip title={url.payResult}>
                        <Button type="link" className="goldLink">查看</Button>
                    </Tooltip>
                )
            }
        }
        const PayMentType = props => {
            if(props.paymentType=='B_C_DIRECT'){
                return <>银企直连</>
            }else if(props.paymentType=='E_BANK'){
                return <>网银支付</>
            }else if(props.paymentType=='CANCEL'){
                return <>取消支付</>
            }else{
                return <></>
            }
        }
        const PayMentXZ= props => {
            if(props.rowData.paymentType=='B_C_DIRECT'){
                return <>
                    <p>对公转账：{props.rowData.toPublic==0?'是':'否'}</p>
                    <p>同行转账：{props.rowData.identicalBank==0?'是':'否'}</p>
                    <p>付款用途：{props.rowData.payPurpose}</p>
                    <p>支付时间：{props.rowData.payTime}</p>
                </>
            }else if(props.rowData.paymentType=='E_BANK'){
                return <>转账时间：{props.rowData.payTime}</>
            }else{
                return <></>
            }
        }
        return(
            <div>
                <table className="commonTable">
                    <tbody>
                        <tr>
                            <td>流程名称</td>
                            <td>{detailMsg.applyProcessName}</td>
                            <td>发起人</td>
                            <td>{user.name}</td>
                        </tr>
                        <tr>
                            <td>发起部门</td>
                            <td>{user.deptName}</td>
                            <td>报销/用款金额</td>
                            <td>{detailMsg.totalAmount}</td>
                        </tr>
                        <tr>
                            <td>类型</td>
                            <td colSpan={3}>{detailMsg.typeStr}</td>
                        </tr>
                        <tr>
                            <td>报销/用款说明</td>
                            <td colSpan={3}>{detailMsg.applyRemark}</td>
                        </tr>
                        <tr>
                            <td>用款凭证</td>
                            <td colSpan={3}>
                                {
                                    (detailMsg.voucher?detailMsg.voucher.split(','):[]).map(item=><Button type="link" href={item} target="blank" className="goldLink">{filterQueryString(item)}</Button>)
                                }
                            </td>
                        </tr>
                    </tbody>
                </table>
                <table className="longTable">
                    <tbody>
                        <tr className="tabTitle">
                            <td colSpan={(this.props.keyStatus==1||this.props.keyStatus==2)?8:6}>账户信息</td>
                        </tr>
                        <tr>
                            <td style={{minWidth:'250px'}}>用款单位</td>
                            <td style={{minWidth:'250px'}}>收款单位</td>
                            <td style={{width:'150px'}}>用款金额（元）</td>
                            <td style={{width:'120px'}}>支付方式</td>
                            <td style={{width:'180px'}}>支付性质</td>
                            {
                                (this.props.keyStatus==1||this.props.keyStatus==2)?
                                <>
                                    <td style={{width:'150px'}}>支付状态</td>
                                    <td style={{width:'100px'}}>操作</td>
                                </>:null
                            }
                            <td style={{width:'150px'}}>备注</td>
                        </tr>
                        {
                            (detailMsg.detailList||[]).map((item,index)=>
                            <tr key={item.id+index+item.paymentId}>
                                <td key={item.id+index+item.paymentId}>
                                    <p>客户名称：{item.expendCustomerName}</p>
                                    <p>银行户名：{item.expendAccountName}</p>
                                    <p>银行账号：{item.expendAccountNo}</p>
                                    <p>银行名称：{item.expendBankName}</p>
                                </td>
                                <td key={item.id+index+item.paymentId}>
                                    <p>客户名称：{item.incomeCustomerName}</p>
                                    <p>银行户名：{item.incomeAccountName}</p>
                                    <p>银行账号：{item.incomeAccountNo}</p>
                                    <p>银行名称：{item.incomeBankName}</p>
                                </td>
                                <td key={item.id+index+item.paymentId}>{item.amount}</td>
                                <td key={item.id+index+item.paymentId}>
                                    <PayMentType paymentType={item.paymentType}/>
                                </td>
                                <td key={item.id+index+item.paymentId}>
                                    <PayMentXZ rowData={item}/>
                                </td>
                                {
                                    (this.props.keyStatus==1||this.props.keyStatus==2)?
                                    <>
                                    <td key={item.id+index+item.paymentId}>{item.payStatusStr}</td>
                                    <td key={item.id+index+item.paymentId}>
                                        {
                                            detailMsg.detailList?
                                            <UrlPath url={detailMsg.detailList[index]} index={index}></UrlPath>:
                                            null
                                        }
                                    </td>
                                    </>:null
                                }
                                <td key={item.id+index+item.paymentId}>{item.payResult}</td>
                            </tr>)
                        }
                    </tbody>
                </table>
                <table className="commonTable">
                    <tbody>
                            <tr>
                                <td>申请说明</td>
                                <td colSpan={3}>{detailMsg.applyRemark}</td>
                            </tr>
                        {
                            detailMsg.sourceChannel=='OA_FINANCE_EXPENSE'?
                            <tr>
                                <td>OA审批记录</td>
                                <td colSpan={3}>
                                    <Button type="link" className="goldLink" size="small" onClick={this.openRecord}>查看</Button>
                                </td>
                            </tr>:null
                        }
                        <tr>
                            <td>支付审批记录</td>
                            <td colSpan={3}>
                                <Button type="link" className="goldLink" size="small" onClick={this.props.open}>查看</Button>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <Modal title="审批记录" forceRender visible={this.state.visible} style={{minWidth:'960px'}}
                    footer={[
                        <Button className="defaultBtn" onClick={this.closeRecord}>取消</Button>,
                        <Button className="goldBtn" onClick={this.closeRecord}>确定</Button>,
                    ]}>
                    <PayRecord recordList={detailMsg.oaApprovalRecordList}/>
                </Modal>
            </div>
        )
    }
}
