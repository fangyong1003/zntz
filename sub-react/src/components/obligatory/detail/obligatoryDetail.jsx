/* 单户债权管理-查看-债权基本信息 */
import React, {Component} from "react";
import {filterThousands} from '@public/';
import '@/assets/css/public.scss';
import Big from "big.js";

class ObligatoryDetail extends Component {
    render() {
        let obligorApplyWrapper = this.props.obligorApplyWrapper || {};

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>债权基本信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>基准日</td>
                        <td>{obligorApplyWrapper.baseDate}</td>
                        <td>司法状态</td>
                        <td>{obligorApplyWrapper.judicialStatus}</td>
                    </tr>
                    <tr>
                        <td>诉讼法院</td>
                        <td>{obligorApplyWrapper.litigationCourt}</td>
                        <td>债权本金（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.principal)}</td>
                    </tr>
                    <tr>
                        <td>债权利息（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.interest)}</td>
                        <td>本息合计（元）</td>
                        <td>{filterThousands(new Big(obligorApplyWrapper.principal || 0).plus(new Big(obligorApplyWrapper.interest || 0)).toFixed(2))}</td>
                    </tr>
                    <tr>
                        <td>处置状态</td>
                        <td>{obligorApplyWrapper.disposalStatusStr}</td>
                        <td>司法状态备注</td>
                        <td>{obligorApplyWrapper.judicialStatusRemark}</td>
                    </tr>
                    <tr>
                        <td>关注日</td>
                        <td>{obligorApplyWrapper.concernDate}</td>
                        <td>关注日说明</td>
                        <td>{obligorApplyWrapper.concernDateRemark}</td>
                    </tr>
                    </tbody>
                </table>
            </div>
        )
    }
}

export default ObligatoryDetail;
