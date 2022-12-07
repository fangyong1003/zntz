/* 项目申请-不良资产-配资处置申请-查看-还款信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import Big from "big.js";
import {filterThousands, filterQueryString} from '@public/';
import {Input} from "antd";
import SpicialNode from '@view/project/SpicialNode.jsx';

let {TextArea} = Input;

class DisposalRepayDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    render() {
        let record = this.props.record || {};
        let {projectRepaymentZgDetailsDTO: repaymentDetail = {}} = record;
        //实还总额 = 还款本金 + 还款利息 + 还款服务费
        let totalAmount = new Big(repaymentDetail.principal || 0).plus(new Big(repaymentDetail.interest || 0)).plus(new Big(repaymentDetail.managementAmount || 0)).toFixed(2);
        //剩余金额 = 打款金额 - 实还总额
        let remainPrincipal = new Big(repaymentDetail.repayTotalAmount || 0).minus(new Big(totalAmount || 0)).toFixed(2);

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>还款信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>还款类型</td>
                        <td>{repaymentDetail.repaymentMethod}</td>
                        <td>还款期数</td>
                        <td>{repaymentDetail.planPeriod}</td>
                    </tr>
                    <tr>
                        <td>打款金额（元）</td>
                        <td>{filterThousands(repaymentDetail.repayTotalAmount)}</td>
                        <td>还款本金（元）</td>
                        <td>{filterThousands(repaymentDetail.principal)}</td>
                    </tr>
                    <tr>
                        <td>还款利息（元）</td>
                        <td>{filterThousands(repaymentDetail.interest)}</td>
                        <td>还款服务费（元）</td>
                        <td>{filterThousands(repaymentDetail.managementAmount)}</td>
                    </tr>
                    <tr>
                        <td>实还总额（元）</td>
                        <td>{filterThousands(totalAmount)}</td>
                        <td>剩余金额（元）</td>
                        <td>{filterThousands(remainPrincipal)}</td>
                    </tr>
                    <tr>
                        <td>实际还款时间</td>
                        <td>{repaymentDetail.repayTime}</td>
                        <td>还款责任人</td>
                        <td>{repaymentDetail.repayOperatorName}</td>
                    </tr>
                    <tr>
                        <td>备注</td>
                        <td colSpan={3}>
                            <TextArea value={repaymentDetail.remark} readOnly bordered={false}
                                      autoSize style={{paddingLeft: '0'}}/>
                        </td>
                    </tr>
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>材料附件</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>还款凭证</td>
                        <td colSpan={3}>
                            {
                                repaymentDetail.repayVoucher && (repaymentDetail.repayVoucher.split(',').map((it, i) =>
                                    <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    <tr>
                        <td>其他资料</td>
                        <td colSpan={3}>
                            {
                                repaymentDetail.otherInfo && (repaymentDetail.otherInfo.split(',').map((it, i) =>
                                    <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    {/*<SpicialNode listType={this.props.listType} workflowData={this.props.parWorkflowData}*/}
                    {/*             detailMsg={record}/>*/}
                    </tbody>
                </table>
            </div>
        );
    }
}

export default DisposalRepayDetail;
