/* 单户债权管理-债权列表-自营处置申请-回款确认 */
import React, {Component} from 'react';
import {Button} from 'antd';
import '@/assets/css/public.scss';
import {filterQueryString, filterThousands} from '@public/';

class DisposalRepayDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    render() {
        let record = this.props.record || {};
        let obligorApplyWrapper = record.obligorApplyWrapper || record.obligorWrapper || {};
        let repayApplyWrapper = record.repayApplyWrapper || {};

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>基础信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>所属项目</td>
                        <td>{obligorApplyWrapper.projectName}</td>
                        <td>处置方式</td>
                        <td>{obligorApplyWrapper.disposalMethod}</td>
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
                        <td>{filterThousands(obligorApplyWrapper.remainPrincipal)}</td>
                        <td>剩余利息（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.remainInterest)}</td>
                    </tr>
                    <tr>
                        <td>回款本金（元）</td>
                        <td>{filterThousands(repayApplyWrapper.realPrincipal)}</td>
                        <td>回款利息（元）</td>
                        <td>{filterThousands(repayApplyWrapper.realInterest)}</td>
                    </tr>
                    <tr>
                        <td>回款本息（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.totalRealPrincipalInterest)}</td>
                        <td>当前剩余本金（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.currentRemainPrincipal)}</td>
                    </tr>
                    <tr>
                        <td>当前剩余利息（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.currentRemainInterest)}</td>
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
                                    <a target="_blank" style={{marginRight: 10}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    <tr>
                        <td>其他资料</td>
                        <td colSpan={3}>
                            {
                                obligorApplyWrapper.otherDebtFile && (obligorApplyWrapper.otherDebtFile.split(',').map((it, i) =>
                                    <a target="_blank" style={{marginRight: 10}} className="goldLink"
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
