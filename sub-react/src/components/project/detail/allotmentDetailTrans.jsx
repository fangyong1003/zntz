/* 项目申请-不良资产配资类-查看-基本信息-交易信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import {filterThousands} from '@public/';
import Big from "big.js";
import {Input} from "antd";

let {TextArea} = Input;

class AllotmentDetailTrans extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    calRate = (allotmentAmount, amount) => {
        let allotmentRate = '';
        if (allotmentAmount && amount && amount !== 0) {
            allotmentRate = Number(new Big(allotmentAmount || 0).div(new Big(amount)) * 100).toFixed(2);
        }
        return allotmentRate;
    };
    formatRepaymentMethod = (repaymentMethod) => {
        switch (repaymentMethod) {
            case 'MONTH':
                return '按月付息，到期还本';
            case 'QUARTERLY':
                return '按季付息，到期还本';
            case 'YEAR':
                return '按年付息，到期还本';
            default:
                return '';
        }
    }

    render() {
        let record = this.props.record || {};
        let {projectBaseDTO = {}, projectAllotmentDetailsDTO = {}} = record;
        let allotmentRate = this.calRate(projectAllotmentDetailsDTO.allotmentAmount, projectBaseDTO.amount);

        return (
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
                    <td>{projectAllotmentDetailsDTO.rateYearDays ? projectAllotmentDetailsDTO.rateYearDays + '天' :''}</td>
                </tr>
                <tr>
                    <td>资金占用费还款方式</td>
                    <td>{this.formatRepaymentMethod(projectAllotmentDetailsDTO.repaymentMethod)}</td>
                    <td>管理费类型</td>
                    <td>{projectAllotmentDetailsDTO.serviceFeeType}</td>
                </tr>
                <tr>
                    <td>{`管理费率（${projectAllotmentDetailsDTO.serviceFeeRateUnit || '%/月'}）`}</td>
                    <td>{projectAllotmentDetailsDTO.serviceFeeRate}</td>
                    <td>管理费说明</td>
                    <td>
                        <TextArea value={projectAllotmentDetailsDTO.serviceFeeRemark} readOnly bordered={false}
                                  autoSize style={{paddingLeft: '0'}}/>
                    </td>
                </tr>
                <tr>
                    <td>管理支付方式</td>
                    <td>{projectAllotmentDetailsDTO.serviceFeePaymentMethod}</td>
                    <td>交易结构模式</td>
                    <td>{projectAllotmentDetailsDTO.transModel}</td>
                </tr>
                <tr>
                    <td>债权流转次数</td>
                    <td>{projectAllotmentDetailsDTO.debtTransNum === '1' ? '一手包' : '二手包'}</td>
                    <td>预计交易时间</td>
                    <td>{projectAllotmentDetailsDTO.proTransDate}</td>
                </tr>
                </tbody>
            </table>
        );
    }
}

export default AllotmentDetailTrans;
