/* 项目申请-通道/管理业务-查看-基本信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import {filterQueryString, filterThousands} from '@public/';
import Big from "big.js";

class ManageDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    render() {
        let record = this.props.record || {};
        let {projectBaseDTO = {}, projectManageDetailsDTO = {}, projectFinancingDTO = {}} = record;
        let uploadFileArray = [
            {key: '1', formLabel: '尽调报告', formName: 'dueDiligenceReport', node: projectBaseDTO},
            {key: '2', formLabel: '项目资料', formName: 'projectMaterialReport', node: projectBaseDTO},
            {key: '3', formLabel: '其他资料', formName: 'otherReport', node: projectBaseDTO}
        ];

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>后手基本信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>后手名称</td>
                        <td>{projectFinancingDTO.financingCustomerName}</td>
                        <td>后手证件类型</td>
                        <td>{projectFinancingDTO.financingCustomerType}</td>
                    </tr>
                    <tr>
                        <td>后手证件号</td>
                        <td>{projectFinancingDTO.financingCustomerIdNo}</td>
                        <td>法定代表人</td>
                        <td>{projectFinancingDTO.financingLegalName}</td>
                    </tr>
                    <tr>
                        <td>法定代表人证件号</td>
                        <td>{projectFinancingDTO.financingLegalIdNo}</td>
                        <td>实际控制人</td>
                        <td>{projectFinancingDTO.financingActualIdNo}</td>
                    </tr>
                    <tr>
                        <td>实际控制人证件号</td>
                        <td colSpan={3}>{projectFinancingDTO.financingActualIdNo}</td>
                    </tr>
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>交易信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>合同金额（元）</td>
                        <td>{filterThousands(projectBaseDTO.amount)}</td>
                        <td>{`合同期限（${projectManageDetailsDTO.contractTermUnit || '年'}）`}</td>
                        <td>{projectManageDetailsDTO.contractTerm}</td>
                    </tr>
                    <tr>
                        <td>{`通道费（${projectManageDetailsDTO.manageFeeUnit || '元'}）`}</td>
                        <td>{projectManageDetailsDTO.manageFee}</td>
                        <td>付款方式</td>
                        <td>{projectManageDetailsDTO.paymentMethod}</td>
                    </tr>
                    <tr>
                        <td>增信措施</td>
                        <td colSpan={3}>{projectManageDetailsDTO.creditMethod}</td>
                    </tr>
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>材料附件</p>
                <table className="commonTable">
                    <tbody>
                    {
                        uploadFileArray.map(item => (
                            <tr key={item.key}>
                                <td>{item.formLabel}</td>
                                <td colSpan={3}>
                                    {
                                        item.node[item.formName] && (item.node[item.formName].split(',').map((it, i) =>
                                            <a target="_blank" style={{marginRight: 10}} className="goldLink"
                                               href={it}>{filterQueryString(it) ? filterQueryString(it) : ''}</a>))
                                    }
                                </td>
                            </tr>
                        ))
                    }
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>申请信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>退出方案</td>
                        <td colSpan="3">{projectManageDetailsDTO.exitMethod}</td>
                    </tr>
                    <tr>
                        <td>特殊事项</td>
                        <td colSpan="3">{projectBaseDTO.specialRemark}</td>
                    </tr>
                    <tr>
                        <td>申请说明</td>
                        <td colSpan="3">{projectBaseDTO.processRemark}</td>
                    </tr>
                    </tbody>
                </table>
            </div>
        );
    }
}

export default ManageDetail;
