/* 单户债权管理-转让-委托人基本信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';

class AssignorCustomerDetail extends Component {
    render() {
        let record = this.props.record || {};
        let assignorCustomerData = record.assignorCustomerData || {};
        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>委托人基本信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>委托人名称</td>
                        <td>{assignorCustomerData.name}</td>
                        <td>证件类型</td>
                        <td>{assignorCustomerData.name && '身份证号'}</td>
                    </tr>
                    <tr>
                        <td>证件号</td>
                        <td>{assignorCustomerData.certNumber}</td>
                        <td>委托日期</td>
                        <td>{record.entrustDate}</td>
                    </tr>
                    </tbody>
                </table>
            </div>
        );
    }
}

export default AssignorCustomerDetail;
