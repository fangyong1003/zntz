/* 单户债权管理-债权列表-自营处置申请查看 */
import React, {Component} from 'react';
import {Button} from 'antd';
import '@/assets/css/public.scss';
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord.jsx';
import DisposalRepayDetail from "@/components/obligatory/disposal/detail/disposalRepayDetail";
import DisposalLiquidateDetail from "@/components/obligatory/disposal/detail/disposaLiquidateDetail";
import DisposalWriteOffDetail from "@/components/obligatory/disposal/detail/disposalWriteOffDetail";

class DisposalDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        this.$WorkFlowRd && this.$WorkFlowRd.getList(record.processId);
    };

    render() {
        let record = this.props.record || {};
        let obligorApplyWrapper = record.obligorApplyWrapper || record.obligorWrapper || {};
        return (
            <div className="fullScreenModal">
                {/*单户债权回款确认*/
                    obligorApplyWrapper.operationType === 'REPAY_CONFIRM' &&
                    <DisposalRepayDetail record={record}/>
                }
                {/*单户债权单户清收*/
                    obligorApplyWrapper.operationType === 'SINGLE_LIQUIDATE' &&
                    <DisposalLiquidateDetail record={record}/>
                }
                {/*单户债权销账*/
                    obligorApplyWrapper.operationType === 'WRITE_OFF' &&
                    <DisposalWriteOffDetail record={record}/>
                }
                {/*审批记录*/}
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>审批记录</p>
                <WorkFlowRd onRef={ref => this.$WorkFlowRd = ref}/>
                <div className="FuscreenFooter">
                    <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                </div>
            </div>
        );
    }
}

export default DisposalDetail;
