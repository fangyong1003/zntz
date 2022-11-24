/* 单户债权管理-转让-债权转让信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import {filterThousands} from '@public/';
import {Input} from "antd";

let {TextArea} = Input;

class AssigneeCustomerDetail extends Component {
    render() {
        let record = this.props.record || {};
        let assigneeCustomerData = record.assigneeCustomerData || {};
        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>债权转让信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>受让人名称</td>
                        <td>{assigneeCustomerData.customerName}</td>
                        <td>证件类型</td>
                        <td>{assigneeCustomerData.customerName && '社会信用代码'}</td>
                    </tr>
                    <tr>
                        <td>证件号</td>
                        <td>{assigneeCustomerData.customerCertNumber}</td>
                        <td>法定代表人</td>
                        <td>{assigneeCustomerData.legalCustomerName}</td>
                    </tr>
                    <tr>
                        <td>法人代表人证件号</td>
                        <td>{assigneeCustomerData.legalCustomerCertNumber}</td>
                        <td>实际控制人</td>
                        <td>{assigneeCustomerData.actualCustomerName}</td>
                    </tr>
                    <tr>
                        <td>实际控制人证件号</td>
                        <td>{assigneeCustomerData.actualCustomerCertNumber}</td>
                        <td>拟转让日期</td>
                        <td>{record.preTransDate}</td>
                    </tr>
                    <tr>
                        <td>拟转让基准日</td>
                        <td>{record.preTransBaseDate}</td>
                        <td>{`拟转让价格（${(record.preTransAmountUnit === 'YUAN' ? '元' : '万元') || '元'}）`}</td>
                        <td>{filterThousands(record.preTransAmount)}</td>
                    </tr>
                    <tr>
                        <td>付款方式</td>
                        <td>{record.paymentMethod}</td>
                        <td>分期还款计划</td>
                        <td>
                            <TextArea value={record.repayPlanRemark} readOnly bordered={false} autoSize
                                      style={{paddingLeft: '0'}}/>
                        </td>
                    </tr>
                    </tbody>
                </table>
            </div>
        );
    }
}

export default AssigneeCustomerDetail;
