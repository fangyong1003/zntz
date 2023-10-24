/* 单户债权管理-查看-处置价值信息 */
import React, {Component} from "react";
import {filterThousands} from '@public/';
import '@/assets/css/public.scss';
import {Input} from "antd";

let {TextArea} = Input;

class DisposalDetail extends Component {
    render() {
        let obligorApplyWrapper = this.props.obligorApplyWrapper || {};

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>处置价值信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>整体估值（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.totalValuation)}</td>
                        <td>抵押物估值（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.mortgageValuation)}</td>
                    </tr>
                    <tr>
                        <td>担保估值（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.guaranteeValuation)}</td>
                        <td>其他估值（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.otherValuation)}</td>
                    </tr>
                    <tr>
                        <td>处置成本（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.disposalCosts)}</td>
                        <td>计划回现（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.plannedCashBack)}</td>
                    </tr>
                    <tr>
                        <td>净回现（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.netCashBack)}</td>
                        <td>回收期限（月）</td>
                        <td>{obligorApplyWrapper.paybackPeriod}</td>
                    </tr>
                    <tr>
                        <td>其他费用支付</td>
                        <td colSpan={3}>
                            <TextArea value={obligorApplyWrapper.otherAmountRemark} readOnly bordered={false} autoSize
                                      style={{paddingLeft: '0'}}/>
                        </td>
                    </tr>
                    </tbody>
                </table>
            </div>
        );
    }
}

export default DisposalDetail;
