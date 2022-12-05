/* 单户债权管理-债权列表-自营处置申请-单户清收 */
import React, {Component} from 'react';
import {Button} from 'antd';
import '@/assets/css/public.scss';
import {filterThousands, filterQueryString} from '@public/';
import DisposalDetailBasic from "@/components/obligatory/disposal/detail/disposalDetailBasic";
import RepayRecord from "@/components/obligatory/disposal/repayRecord";
import Big from "big.js";

class DisposalLiquidateDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    openModal = () => {
        this.$RepayRecord.openModal(this.props.record);
    };
    calAmount = (obligorApplyWrapper) => {
        //剩余本金=债权本金-回款本金
        let remainPrincipal = new Big(obligorApplyWrapper.principal || 0).minus(new Big(obligorApplyWrapper.realPrincipal || 0)).toFixed(2);
        //剩余利息=债权利息-回款利息
        let remainInterest = new Big(obligorApplyWrapper.interest || 0).minus(new Big(obligorApplyWrapper.realInterest || 0)).toFixed(2);
        //剩余本息=剩余本金+剩余利息
        let remainPrincipalInterest = new Big(remainPrincipal || 0).plus(new Big(remainInterest || 0)).toFixed(2);
        return {remainPrincipal, remainInterest, remainPrincipalInterest};
    };

    render() {
        let record = this.props.record || {};
        let obligorApplyWrapper = record.obligorApplyWrapper || record.obligorWrapper || {};
        let remainAmountInfo = this.calAmount(obligorApplyWrapper);

        return (
            <div>
                <DisposalDetailBasic obligorApplyWrapper={obligorApplyWrapper}/>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>债权信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>基准日</td>
                        <td>{obligorApplyWrapper.baseDate}</td>
                        <td>司法状态</td>
                        <td>{obligorApplyWrapper.judicialStatus}</td>
                    </tr>
                    <tr>
                        <td>处置状态</td>
                        <td>{obligorApplyWrapper.disposalStatusStr}</td>
                        <td>债权本息（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.totalPrincipalInterest)}</td>
                    </tr>
                    <tr>
                        <td>债权本金（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.principal)}</td>
                        <td>债权利息（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.interest)}</td>
                    </tr>
                    <tr>
                        <td>剩余本息（元）</td>
                        <td>{filterThousands(remainAmountInfo.remainPrincipalInterest)}</td>
                        <td>剩余本金（元）</td>
                        <td>{filterThousands(remainAmountInfo.remainPrincipal)}</td>
                    </tr>
                    <tr>
                        <td>剩余利息（元）</td>
                        <td>{filterThousands(remainAmountInfo.remainInterest)}</td>
                        <td>回款记录</td>
                        <td><Button type="link" className="goldLink" size="small"
                                    onClick={this.openModal}>查看</Button></td>
                    </tr>
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>材料附件</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>处置方案</td>
                        <td colSpan={3}>
                            {
                                obligorApplyWrapper.disposalPlanFile && (obligorApplyWrapper.disposalPlanFile.split(',').map((it, i) =>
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
                <RepayRecord onRef={ref => this.$RepayRecord = ref}/>
            </div>
        );
    }
}

export default DisposalLiquidateDetail;
