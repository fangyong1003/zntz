/* 项目申请-不良资产-配资处置申请-查看 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import Big from "big.js";
import {filterThousands} from '@public/';
import {Button} from "antd";
import RepaymentRecordModal from "@/components/project/disposal/repaymentRecordModal";
import DisposalRepayDetail from "@/components/project/disposal/detail/disposalRepayDetail";
import DisposalExtensionDetail from "@/components/project/disposal/detail/disposalExtensionDetail";
import AllotmentBasic from "@/components/project/detail/allotmentBasic";
import DisposalExtensionDetailBasic from "@/components/project/disposal/detail/disposalExtensionDetailBasic";

class AllotmentDisposalDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = () => {
        let details = this.props.details || {};
        let {projectBaseDTO = {}} = details;
        if (projectBaseDTO.operationType === 'PROJECT_PA_ACQUISITION') {
            this.$AllotmentBasic.init(projectBaseDTO);
        }
    };
    openModal = (projectRepaymentZgDetailsDTOS) => {
        this.$RepaymentRecordModal.openModal(projectRepaymentZgDetailsDTOS);
    };
    calRate = (allotmentAmount, amount) => {
        let allotmentRate = '';
        if (allotmentAmount && amount && amount !== 0) {
            allotmentRate = Number(new Big(allotmentAmount || 0).div(new Big(amount)) * 100).toFixed(2);
        }
        return allotmentRate;
    };
    formatOperationType = (operationType) => {
        switch (operationType) {
            case 'ALLOTMENT_REPAY':
                return '还款确认';
            case 'PROJECT_PA_EXTENSION':
                return '展期';
            case 'PROJECT_PA_ACQUISITION':
                return '配资转自营';
            case 'PROJECT_PA_OVER':
                return '结清处置';
            default:
                return '';
        }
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
    };
    formatDebtTransNum = (debtTransNum) => {
        switch (debtTransNum) {
            case '1':
                return '一手包';
            case '2':
                return '二手包';
            default:
                return '';
        }
    };

    render() {
        let record = this.props.details || {};
        let {
            projectBaseDTO = {},
            projectAllotmentDetailsDTO = {},
            projectRepaymentZgDetailsDTOS = [],
            projectExtensionDetailsDTOS = []
        } = record;
        let allotmentRate = this.calRate(projectAllotmentDetailsDTO.allotmentAmount, projectBaseDTO.amount);

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>基础信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>项目名称</td>
                        <td>{projectBaseDTO.name}</td>
                        <td>处置方式</td>
                        <td>{this.formatOperationType(projectBaseDTO.operationType)}</td>
                    </tr>
                    <tr>
                        <td>资产包名称</td>
                        <td>{projectAllotmentDetailsDTO.assetsName}</td>
                        <td>交易金额（元）</td>
                        <td>{filterThousands(projectBaseDTO.amount)}</td>
                    </tr>
                    <tr>
                        <td>首付款金（元）</td>
                        <td>{filterThousands(projectAllotmentDetailsDTO.firstAmount)}</td>
                        <td>配资金额（元）</td>
                        <td>{filterThousands(projectAllotmentDetailsDTO.allotmentAmount)}</td>
                    </tr>
                    <tr>
                        <td>配资比例（%）</td>
                        <td>{allotmentRate}</td>
                        <td>配资期限（月）</td>
                        <td>{projectAllotmentDetailsDTO.allotmentTerm}</td>
                    </tr>
                    <tr>
                        <td>提前还款期限（月）</td>
                        <td>{projectAllotmentDetailsDTO.prepaymentTerm}</td>
                        <td>资金占用费（%/年）</td>
                        <td>{projectAllotmentDetailsDTO.rate}</td>
                    </tr>
                    <tr>
                        <td>资金占用费年计费天数</td>
                        <td>{projectAllotmentDetailsDTO.rateYearDays ? projectAllotmentDetailsDTO.rateYearDays + '天' : ''}</td>
                        <td>资金占用费还款方式</td>
                        <td>{this.formatRepaymentMethod(projectAllotmentDetailsDTO.repaymentMethod)}</td>
                    </tr>
                    <tr>
                        <td>管理费类型</td>
                        <td>{projectAllotmentDetailsDTO.serviceFeeType}</td>
                        <td>{`管理费率（${projectAllotmentDetailsDTO.serviceFeeRateUnit || '%/月'}）`}</td>
                        <td>{projectAllotmentDetailsDTO.serviceFeeRate}</td>
                    </tr>
                    <tr>
                        <td>管理费说明</td>
                        <td>{projectAllotmentDetailsDTO.serviceFeeRemark}</td>
                        <td>管理支付方式</td>
                        <td>{projectAllotmentDetailsDTO.serviceFeePaymentMethod}</td>
                    </tr>
                    <tr>
                        <td>交易结构模式</td>
                        <td>{projectAllotmentDetailsDTO.transModel}</td>
                        <td>债权流转次数</td>
                        <td>{this.formatDebtTransNum(projectAllotmentDetailsDTO.debtTransNum)}</td>
                    </tr>
                    <tr>
                        <td>预计交易时间</td>
                        <td>{projectAllotmentDetailsDTO.proTransDate}</td>
                        <td>实还记录</td>
                        <td><Button type="link" className="goldLink" size="small"
                                    onClick={() => this.openModal(projectRepaymentZgDetailsDTOS)}>查看</Button></td>
                    </tr>
                    </tbody>
                </table>
                {
                    projectBaseDTO.operationType !== 'PROJECT_PA_EXTENSION' && projectExtensionDetailsDTOS.length > 0 &&
                    <DisposalExtensionDetailBasic projectExtensionDetailsDTO={projectExtensionDetailsDTOS[0]}/>
                }
                {
                    projectBaseDTO.operationType === 'ALLOTMENT_REPAY' &&
                    <DisposalRepayDetail record={record}/>
                }
                {
                    projectBaseDTO.operationType === 'PROJECT_PA_EXTENSION' &&
                    <DisposalExtensionDetail record={record}/>
                }
                {
                    projectBaseDTO.operationType === 'PROJECT_PA_ACQUISITION' &&
                    <AllotmentBasic onRef={ref => this.$AllotmentBasic = ref} details={record}
                                    listType={this.props.listType} parWorkflowData={this.props.parWorkflowData}/>
                }
                <RepaymentRecordModal onRef={ref => this.$RepaymentRecordModal = ref}/>
            </div>
        );
    }
}

export default AllotmentDisposalDetail;
