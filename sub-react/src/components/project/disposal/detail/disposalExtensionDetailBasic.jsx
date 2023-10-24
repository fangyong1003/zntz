/* 项目申请-不良资产-配资处置申请-查看-展期 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import {filterThousands} from '@public/';
import {Input} from "antd";

let {TextArea} = Input;

class DisposalExtensionDetailBasic extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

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

    render() {
        let projectExtensionDetailsDTO = this.props.projectExtensionDetailsDTO || {};

        return (
            <div style={this.props.showType === 'disposalEdit' ? {marginBottom: '20px'} : {}}>
                <p className="fullScreenTitle"
                   style={this.props.showType === 'disposalEdit' ? {} : {margin: '20px 0'}}>展期信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>展期本金（元）</td>
                        <td>{filterThousands(projectExtensionDetailsDTO.principal)}</td>
                        <td>展期利息（元）</td>
                        <td>{filterThousands(projectExtensionDetailsDTO.interest)}</td>
                    </tr>
                    <tr>
                        <td>展期期限（月）</td>
                        <td>{projectExtensionDetailsDTO.term}</td>
                        <td>资金占用费（%/年）</td>
                        <td>{projectExtensionDetailsDTO.rate}</td>
                    </tr>
                    <tr>
                        <td>资金占用费年计费天数</td>
                        <td>{projectExtensionDetailsDTO.rateYearDays ? projectExtensionDetailsDTO.rateYearDays + '天' : ''}</td>
                        <td>资金占用费还款方式</td>
                        <td>{this.formatRepaymentMethod(projectExtensionDetailsDTO.repaymentMethod)}</td>
                    </tr>
                    <tr>
                        <td>管理费类型</td>
                        <td>{projectExtensionDetailsDTO.serviceFeeType}</td>
                        <td>{`管理费率（${projectExtensionDetailsDTO.serviceFeeRateUnit || '%/月'}）`}</td>
                        <td>{projectExtensionDetailsDTO.serviceFeeRate}</td>
                    </tr>
                    <tr>
                        <td>管理支付方式</td>
                        <td>{projectExtensionDetailsDTO.serviceFeePaymentMethod}</td>
                        <td>展期开始时间</td>
                        <td>{projectExtensionDetailsDTO.extensionStartTime}</td>
                    </tr>
                    <tr>
                        <td>管理费说明</td>
                        <td colSpan={3}>
                            <TextArea value={projectExtensionDetailsDTO.serviceFeeRemark} readOnly bordered={false}
                                      autoSize style={{paddingLeft: '0'}}/>
                        </td>
                    </tr>
                    </tbody>
                </table>
            </div>
        );
    }
}

export default DisposalExtensionDetailBasic;
