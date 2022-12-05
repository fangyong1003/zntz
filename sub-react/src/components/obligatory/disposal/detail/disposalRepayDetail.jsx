/* 单户债权管理-债权列表-自营处置申请-回款确认 */
import React, {Component} from 'react';
import {Button} from 'antd';
import '@/assets/css/public.scss';
import {filterQueryString, filterThousands} from '@public/';
import Big from "big.js";

class DisposalRepayDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    calAmount = (obligorApplyWrapper, repayApplyWrapper) => {
        //剩余本金=债权本金-回款本金
        let remainPrincipal = new Big(obligorApplyWrapper.principal || 0).minus(new Big(obligorApplyWrapper.realPrincipal || 0)).toFixed(2);
        //剩余利息=债权利息-回款利息
        let remainInterest = new Big(obligorApplyWrapper.interest || 0).minus(new Big(obligorApplyWrapper.realInterest || 0)).toFixed(2);
        //回款本息 = 回款本金 + 回款利息
        let totalRealPrincipalInterest = new Big(repayApplyWrapper.realPrincipal || 0).plus(new Big(repayApplyWrapper.realInterest || 0)).toFixed(2);
        //当前剩余本金 = 债权剩余本金（取项目信息）- 回款本金
        let currentRemainPrincipal = new Big(remainPrincipal || 0).minus(new Big(repayApplyWrapper.realPrincipal || 0)).toFixed(2);
        //当前剩余利息 = 债权剩余利息（取项目信息）- 回款利息
        let currentRemainInterest = new Big(remainInterest || 0).minus(new Big(repayApplyWrapper.realInterest || 0)).toFixed(2);
        return {
            remainPrincipal,
            remainInterest,
            totalRealPrincipalInterest,
            currentRemainPrincipal,
            currentRemainInterest
        };
    };
    formatOperationType = (operationType) => {
        switch (operationType) {
            case 'REPAY_CONFIRM':
                return '回款确认';
            case 'SINGLE_LIQUIDATE':
                return '单户清收';
            case 'WRITE_OFF':
                return '销账';
            default:
                return '';
        }
    };

    render() {
        let record = this.props.record || {};
        let obligorApplyWrapper = record.obligorApplyWrapper || record.obligorWrapper || {};
        let repayApplyWrapper = record.repayApplyWrapper || {};
        let remainAmountInfo = this.calAmount(obligorApplyWrapper, repayApplyWrapper);

        return (
            <div>
                <p className="fullScreenTitle">基础信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>所属项目</td>
                        <td>{obligorApplyWrapper.projectName}</td>
                        <td>处置方式</td>
                        <td>{this.formatOperationType(obligorApplyWrapper.operationType)}</td>
                    </tr>
                    <tr>
                        <td>债务人编号</td>
                        <td>{obligorApplyWrapper.obligorNo}</td>
                        <td>债务人名称</td>
                        <td>{obligorApplyWrapper.obligorName}</td>
                    </tr>
                    <tr>
                        <td>债权本金（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.principal)}</td>
                        <td>债权利息（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.interest)}</td>
                    </tr>
                    <tr>
                        <td>剩余本金（元）</td>
                        <td>{filterThousands(remainAmountInfo.remainPrincipal)}</td>
                        <td>剩余利息（元）</td>
                        <td>{filterThousands(remainAmountInfo.remainInterest)}</td>
                    </tr>
                    <tr>
                        <td>回款本金（元）</td>
                        <td>{filterThousands(repayApplyWrapper.realPrincipal)}</td>
                        <td>回款利息（元）</td>
                        <td>{filterThousands(repayApplyWrapper.realInterest)}</td>
                    </tr>
                    <tr>
                        <td>回款本息（元）</td>
                        <td>{filterThousands(remainAmountInfo.totalRealPrincipalInterest)}</td>
                        <td>当前剩余本金（元）</td>
                        <td>{filterThousands(remainAmountInfo.currentRemainPrincipal)}</td>
                    </tr>
                    <tr>
                        <td>当前剩余利息（元）</td>
                        <td>{filterThousands(remainAmountInfo.currentRemainInterest)}</td>
                        <td>清收责任人（元）</td>
                        <td>{repayApplyWrapper.managerName}</td>
                    </tr>
                    <tr>
                        <td>回款方式</td>
                        <td colSpan={3}>{repayApplyWrapper.repayMethod}</td>
                    </tr>
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>材料附件</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>回款凭证</td>
                        <td colSpan={3}>
                            {
                                repayApplyWrapper.repayVoucher && (repayApplyWrapper.repayVoucher.split(',').map((it, i) =>
                                    <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    <tr>
                        <td>其他资料</td>
                        <td colSpan={3}>
                            {
                                obligorApplyWrapper.otherDebtFile && (obligorApplyWrapper.otherDebtFile.split(',').map((it, i) =>
                                    <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    </tbody>
                </table>
                {
                    this.props.showType === 'detail' &&
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                    </div>

                }
            </div>
        );
    }
}

export default DisposalRepayDetail;
