/* 单户债权管理-债权列表-自营处置申请-销账 */
import React, {Component} from 'react';
import {Button} from 'antd';
import '@/assets/css/public.scss';
import {filterThousands} from '@public/';
import DisposalDetailBasic from "@/components/obligatory/disposal/detail/disposalDetailBasic";

class DisposalWriteOffDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    render() {
        let record = this.props.record || {};
        let obligorApplyWrapper = record.obligorApplyWrapper || record.obligorWrapper || {};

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
                        <td>债权本息（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.totalPrincipalInterest)}</td>
                        <td>债权本金（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.principal)}</td>
                    </tr>
                    <tr>
                        <td>债权利息（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.interest)}</td>
                        <td>收回本息合计（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.totalRealPrincipalInterest)}</td>
                    </tr>
                    <tr>
                        <td>收回本金合计（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.realPrincipal)}</td>
                        <td>收回利息合计（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.totalRealPrincipalInterest)}</td>
                    </tr>
                    <tr>
                        <td>总完成率（%）</td>
                        <td colSpan={3}>{obligorApplyWrapper.totalCompleteRate}</td>
                    </tr>
                    <tr>
                        <td>备注</td>
                        <td colSpan={3}>{obligorApplyWrapper.judicialStatusRemark}</td>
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

export default DisposalWriteOffDetail;
