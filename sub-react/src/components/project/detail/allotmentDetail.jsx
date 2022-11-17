/* 项目申请-不良资产配资类-查看-基本信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import {filterQueryString, filterThousands} from '@public/';
import Big from "big.js";

class AllotmentDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    render() {
        let record = this.props.record || {};
        let {projectBaseDTO = {}, projectAllotmentDetailsDTO = {}, projectFinancingDTO = {}} = record;
        let allotmentRate = new Big(projectAllotmentDetailsDTO.allotmentAmount || 0).div(new Big(projectBaseDTO.amount)) * 100;
        let uploadFileArray = [
            {key: '1', formLabel: '尽调报告', formName: 'dueDiligenceReport', node: projectBaseDTO},
            {key: '2', formLabel: '项目资料', formName: 'projectMaterialReport', node: projectBaseDTO},
            {key: '3', formLabel: '补充资料', formName: 'supplementInfo', node: projectAllotmentDetailsDTO},
            {key: '4', formLabel: '配置人资料', formName: 'configInfo', node: projectAllotmentDetailsDTO},
            {key: '5', formLabel: '债权持有人资料', formName: 'debtOwnerInfo', node: projectAllotmentDetailsDTO},
            {key: '6', formLabel: '其他资料', formName: 'otherReport', node: projectBaseDTO}
        ];

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>配资人基本信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>配资人</td>
                        <td>{projectFinancingDTO.financingCustomerName}</td>
                        <td>配资人证件类型</td>
                        <td>{projectFinancingDTO.financingCustomerType}</td>
                    </tr>
                    <tr>
                        <td>配资人证件号</td>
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
                        <td>交易金额（元）</td>
                        <td>{filterThousands(projectBaseDTO.amount)}</td>
                        <td>首付款金（元）</td>
                        <td>{filterThousands(projectAllotmentDetailsDTO.firstAmount)}</td>
                    </tr>
                    <tr>
                        <td>配资金额（元）</td>
                        <td>{filterThousands(projectAllotmentDetailsDTO.allotmentAmount)}</td>
                        <td>配资比例（%）</td>
                        <td>{allotmentRate}</td>
                    </tr>
                    <tr>
                        <td>配资期限（月）</td>
                        <td>{projectAllotmentDetailsDTO.allotmentTerm}</td>
                        <td>提前还款期限（月）</td>
                        <td>{projectAllotmentDetailsDTO.prepaymentTerm}</td>
                    </tr>
                    <tr>
                        <td>资金占用费（%/年）</td>
                        <td>{projectAllotmentDetailsDTO.rate}</td>
                        <td>资金占用费年计费天数</td>
                        <td>{projectAllotmentDetailsDTO.rateYearDays}</td>
                    </tr>
                    <tr>
                        <td>资金占用费还款方式</td>
                        <td>{projectAllotmentDetailsDTO.repaymentMethod}</td>
                        <td>管理费类型</td>
                        <td>{projectAllotmentDetailsDTO.serviceFeeType}</td>
                    </tr>
                    <tr>
                        <td>{`管理费率（${projectAllotmentDetailsDTO.serviceFeeRateUnit || '%/月'}）`}</td>
                        <td>{projectAllotmentDetailsDTO.serviceFeeRate}</td>
                        <td>管理费说明</td>
                        <td>{projectAllotmentDetailsDTO.serviceFeeRemark}</td>
                    </tr>
                    <tr>
                        <td>管理支付方式</td>
                        <td>{projectAllotmentDetailsDTO.serviceFeePaymentMethod}</td>
                        <td>交易结构模式</td>
                        <td>{projectAllotmentDetailsDTO.transModel}</td>
                    </tr>
                    <tr>
                        <td>债权流转次数</td>
                        <td>{projectAllotmentDetailsDTO.debtTransNum}</td>
                        <td>预计交易时间</td>
                        <td>{projectAllotmentDetailsDTO.proTransDate}</td>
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
                                            <a key={i} target="_blank" style={{marginRight: 10}} className="goldLink"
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
                        <td>增信措施</td>
                        <td colSpan="3">{projectAllotmentDetailsDTO.creditMethod}</td>
                    </tr>
                    <tr>
                        <td>退出方案</td>
                        <td colSpan="3">{projectAllotmentDetailsDTO.exitMethod}</td>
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

export default AllotmentDetail;
