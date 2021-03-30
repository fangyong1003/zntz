import React, {Component} from 'react'
import { Button } from 'antd';
import { Collapse } from 'antd';
import '@assets/css/public.scss'
import '@assets/css/payVerifyDetail.scss'
const { Panel } = Collapse;
export default class payVerifyDetail extends Component {
    render(){
        const detailMsg = this.props.detailMsg;
        const HeaderContent = props => {
            return (  
                <table className="commonTable" style={{marginTop:0}}>
                    <tbody>
                        <tr className="tabTitle">
                            <td>申请时间</td>
                            <td>{props.content.applyTime}</td>
                            <td>审批时间</td>
                            <td>{props.content.overTime}</td>
                            <td>审批记录</td>
                            <td>
                                <Button type="link" onClick={this.props.openVerifyDetail} className="goldLink">查看</Button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            )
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
            <div className="payVerifyDetail">
                <Collapse defaultActiveKey={['0']} ghost>
                    {
                        (detailMsg||[]).map((element,index)=>
                            <Panel header={<HeaderContent content={element}/>} key={index} showArrow={false}>
                                <table className="longTable" style={{marginTop:0}}>
                                    <tbody>
                                        <tr className="tabTitle">
                                            <td colSpan={(this.props.keyStatus==1||this.props.keyStatus==2)?7:6} style={{fontSize:'16px'}}>账户信息</td>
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
                                                </>:null
                                            }
                                            <td style={{width:'150px'}}>备注</td>
                                        </tr>
                                        {
                                            (element.detailHistoryList||[]).map((item,index)=>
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
                                                    </>:null
                                                }
                                                <td key={item.id+index+item.paymentId}>{item.payResult}</td>
                                            </tr>)
                                        }
                                    </tbody>
                                </table>
                            </Panel>
                        )
                    }
                </Collapse>
            </div>
        )
    }
}
