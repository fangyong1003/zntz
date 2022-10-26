import React, {Component} from 'react'
import { Space } from 'antd';
import { filterQueryString } from '@public/'
import '@assets/css/public.scss'
export default class WarrentDetail extends Component {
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
                        <td>债权人</td>
                        <td>{detailMsg.creditorCustomerName}</td>
                        <td>债务人</td>
                        <td>{detailMsg.debtorCustomerName}</td>
                    </tr>
                    <tr>
                        <td>保证人名称</td>
                        <td>{detailMsg.customerName}</td>
                        <td>保证人证件号</td>
                        <td>{detailMsg.customerIdNo}</td>
                    </tr>
                    <tr>
                        <td>保证方式</td>
                        <td>{detailMsg.warrantMethodStr}</td>
                        <td>保证合同编号</td>
                        <td>{detailMsg.contractNo}</td>
                    </tr>
                    <tr>
                        <td>债权数额（元）</td>
                        <td>{detailMsg.amount}</td>
                        <td>债权起日</td>
                        <td>{detailMsg.startTime}</td>
                    </tr>
                    <tr>
                        <td>债权止日</td>
                        <td>{detailMsg.endTime}</td>
                        <td>保证合同</td>
                        <td>
                            <Space>
                                {
                                    detailMsg.contractFile?
                                    (detailMsg.contractFile.split(',')||[]).map(element=><div><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></div>):null
                                }
                            </Space>    
                        </td>
                    </tr>
                </tbody>
            </table>
        )
    }
}