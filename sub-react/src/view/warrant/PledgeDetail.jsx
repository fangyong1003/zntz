import React, {Component} from 'react'
import { Space } from 'antd';
import { filterQueryString } from '@public/'
import '@assets/css/public.scss'
export default class PledgeDetail extends Component {
    render(){
        const detailMsg = this.props.detailMsg || {};
        return(
            <table className="commonTable">
                <tbody>
                    <tr>
                        <td>项目名称</td>
                        <td>{detailMsg.projectName}</td>
                        <td>担保类型</td>
                        <td>{detailMsg.typeStr}</td>
                    </tr>
                    <tr>
                        <td>出质人名称</td>
                        <td>{detailMsg.customerName}</td>
                        <td>出质人证件号</td>
                        <td>{detailMsg.customerIdNo}</td>
                    </tr>
                    <tr>
                        <td>质押方式</td>
                        <td>{detailMsg.warrantMethodStr}</td>
                        <td>质押合同编号</td>
                        <td>{detailMsg.contractNo}</td>
                    </tr>
                    <tr>
                        <td>质权人</td>
                        <td>{detailMsg.creditorCustomerName}</td>
                        <td>债务人</td>
                        <td>{detailMsg.debtorCustomerName}</td>
                    </tr>
                    <tr>
                        <td>质物类型</td>
                        <td>{detailMsg.pledgeTypeStr}</td>
                        <td>评估方式</td>
                        <td>{detailMsg.assessmentMethodStr}</td>
                    </tr>
                    <tr>
                        <td>评估价值（元）</td>
                        <td>{detailMsg.assessmentAmount}</td>
                        <td>债权数额（元）</td>
                        <td>{detailMsg.amount}</td>
                    </tr>
                    <tr>
                        <td>债权起止日</td>
                        <td>{detailMsg.startTime}至{detailMsg.endTime}</td>
                        <td>质押登记</td>
                        <td>{detailMsg.registerTag=='1'?'是':null}{detailMsg.registerTag=='0'?'否':null}</td>
                    </tr>
                    <tr>
                        <td>质押登记号</td>
                        <td>{detailMsg.registerNo}</td>
                        <td>质押合同</td>
                        <td>
                            <Space>
                                {
                                    detailMsg.contractFile?
                                    (detailMsg.contractFile.split(',')||[]).map(element=><div><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></div>):null
                                }
                            </Space>
                        </td>
                    </tr>
                    <tr>
                        <td>评估报告</td>
                        <td>
                            <Space>
                                {
                                    detailMsg.assessmentReport?
                                    (detailMsg.assessmentReport.split(',')||[]).map(element=><div><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></div>):null
                                }
                            </Space>
                            </td>
                        <td>质押登记证明</td>
                        <td>
                            <Space>
                                {
                                    detailMsg.registerReport?
                                    (detailMsg.registerReport.split(',')||[]).map(element=><div><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></div>):null
                                }
                            </Space>
                        </td>
                    </tr>
                    <tr>
                        <td>其他</td>
                        <td>
                            <Space>
                                {
                                    detailMsg.otherReport?
                                    (detailMsg.otherReport.split(',')||[]).map(element=><div><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></div>):null
                                }
                            </Space>
                        </td>
                        <td>备注</td>
                        <td>{detailMsg.remark}</td>
                    </tr>
                </tbody>
            </table>
        )
    }
}