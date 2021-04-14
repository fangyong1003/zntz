import React, {Component} from 'react'
import { Button } from 'antd';
import { chineseStr, filterQueryString, formatDate } from '@public/'
import '@assets/css/public.scss'
export default class FinanceDetail extends Component {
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
                            <td>{detailMsg.relatedInfoName}</td>
                        </tr>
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
                                <td key={item.id}>{item.incomeCustomerBankName}</td>
                                <td key={item.id}>{item.incomeCustomerBankCardNo}</td>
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
                                    (detailMsg.voucher?detailMsg.voucher.split(','):[]).map(item=><Button type="link" href={item} target="blank" className="goldLink">{filterQueryString(item)}</Button>)
                                }
                            </td>
                        </tr>
                        <tr>
                            <td>申请说明</td>
                            <td colSpan={3}>{detailMsg.applyRemark}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        )
    }
}
