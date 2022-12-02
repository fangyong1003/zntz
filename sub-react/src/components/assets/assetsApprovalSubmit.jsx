/* 资产审批-审批/查看 */
import React, {Component} from 'react';
import {Button, message} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import WorkflowVerify from '@components/workFlow/WorkflowVerify';
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord';
import Transmit from '@/components/workFlow/Transmit';
import AssetPackageDetailBasic from "@/components/assets/assetPackageDetailBasic";
import ObligatoryRightDetailBasic from "@/components/obligatory/detail/obligatoryRightDetailBasic";
import WarrantDetail from "@/components/warrant/detail/warrantDetail";
import DisposalRepayDetail from "@/components/obligatory/disposal/detail/disposalRepayDetail";
import DisposalLiquidateDetail from "@/components/obligatory/disposal/detail/disposaLiquidateDetail";
import DisposalWriteOffDetail from "@/components/obligatory/disposal/detail/disposalWriteOffDetail";
import TransDetail from "@/components/obligatory/trans/detail/transDetail";

class AssetsApprovalSubmit extends Component {
    state = {
        record: {},
        detail: {},
        showType: '',
        workFlowData: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record, showType) => {
        this.setState({record: record, showType: showType}, () => {
            this.getDetail(record).then((detail) => {
                if (detail) {
                    if (record.type === 'ASSETS_PACKAGE_ADD' || record.type === 'ASSETS_PACKAGE_UPDATE' || record.type === 'OBLIGOR_ADD' || record.type === 'OBLIGOR_UPDATE' || record.type === 'OBLIGOR_REPAY_CONFIRM' || record.type === 'OBLIGOR_SINGLE_LIQUIDATE' || record.type === 'OBLIGOR_WRITE_OFF') {
                        //资产包新建/信息变更、单户债权新建/修改、单户债权回款确认、单户债权单户清收、单户债权销账
                        this.setState({detail: detail});
                    } else if (record.type === 'OBLIGOR_WARRANT_ADD' || record.type === 'OBLIGOR_WARRANT_UPDATE') {//担保品新建/修改
                        this.$WarrantDetail.init(detail);
                    } else if (record.type === 'OBLIGOR_TRANS') {//单户债权转让
                        this.$TransDetail.init(detail);
                    }
                }
            });
            if (showType === 'approval') {
                this.$WorkflowVerify && this.$WorkflowVerify.getWorkflowData(record);
                // this.getWorkFlow(record.processId);
            }
            this.$WorkFlowRd && this.$WorkFlowRd.getList(record.processId);
        });
    };
    getDetail = (record) => {
        let url = '';
        let params = {applyId: record.businessPrimaryKey};
        if (record.type === 'ASSETS_PACKAGE_ADD' || record.type === 'ASSETS_PACKAGE_UPDATE') {//新建、信息变更
            url = `/${API.ApiPath}/v1/assets/apply/detail`;
        } else if (record.type === 'OBLIGOR_ADD' || record.type === 'OBLIGOR_UPDATE' || record.type === 'OBLIGOR_REPAY_CONFIRM' || record.type === 'OBLIGOR_SINGLE_LIQUIDATE' || record.type === 'OBLIGOR_WRITE_OFF') {
            //单户债权新建/修改、单户债权回款确认、单户债权单户清收、单户债权销账
            url = `/${API.ApiPath}/v1/obligor/apply/detail`;
        } else if (record.type === 'OBLIGOR_TRANS') {//单户债权转让
            url = `/${API.ApiPath}/v1/obligor/trans/apply/detail`;
        } else if (record.type === 'OBLIGOR_WARRANT_ADD' || record.type === 'OBLIGOR_WARRANT_UPDATE') {//担保品新建/修改
            url = `/${API.ApiPath}/v1/obligor/warrant/apply/detail`;
        }
        return API.GET(url, params).then((res) => {
            if (res.code === '000000') {
                return res.data;
            } else {
                message.error(res.msg);
            }
        });
    };
    getWorkFlow = (processId) => {
        API.GET(`/${API.ApiPath}/v1/approval/common/use/apply/process`, {processId: processId}).then((res) => {
            if (res.code === '000000') {
                this.setState({workFlowData: res.data || {}});
            } else {
                this.setState({workFlowData: {}});
                message.error(res.msg);
            }
        });
    };
    submitVerify = async () => {
        let verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.applyId = this.state.record.businessPrimaryKey;
        verifyData.wfType = this.state.record.type;
        API.POST(`/${API.ApiPath}/v1/assets/common/approval/execute`, verifyData).then(res => {
            if (res.code === '000000') {
                this.props.goBack(true);
                message.success(res.msg);
            } else {
                message.error(res.msg);
            }
        });
    };
    toTransmit = () => {//转发
        this.$transmitRef.openDialog();
    };

    render() {
        let record = this.state.record || {};
        let detail = this.state.detail || {};
        return (
            <div className="fullScreenModal">
                {/*资产包新建/修改*/
                    (record.type === 'ASSETS_PACKAGE_ADD' || record.type === 'ASSETS_PACKAGE_UPDATE') &&
                    <AssetPackageDetailBasic record={detail}/>
                }
                {/*单户债权新建/修改*/
                    (record.type === 'OBLIGOR_ADD' || record.type === 'OBLIGOR_UPDATE') &&
                    <ObligatoryRightDetailBasic record={detail}/>
                }
                {/*担保品新建/修改*/
                    (record.type === 'OBLIGOR_WARRANT_ADD' || record.type === 'OBLIGOR_WARRANT_UPDATE') &&
                    <WarrantDetail onRef={ref => this.$WarrantDetail = ref} showType="warrantApproval"/>
                }
                {/*单户债权回款确认*/
                    record.type === 'OBLIGOR_REPAY_CONFIRM' &&
                    <DisposalRepayDetail record={detail}/>
                }
                {/*单户债权单户清收*/
                    record.type === 'OBLIGOR_SINGLE_LIQUIDATE' &&
                    <DisposalLiquidateDetail record={detail}/>
                }
                {/*单户债权销账*/
                    record.type === 'OBLIGOR_WRITE_OFF' &&
                    <DisposalWriteOffDetail record={detail}/>
                }
                {/*单户债权转让*/
                    record.type === 'OBLIGOR_TRANS' &&
                    <TransDetail onRef={ref => this.$TransDetail = ref} showType="approval"/>
                }
                {/*审批*/
                    this.state.showType === 'approval' &&
                    <div>
                        <WorkflowVerify onRef={ref => this.$WorkflowVerify = ref}/>
                        <div className="FuscreenFooter">
                            <Button className="defaultBtn" onClick={() => this.props.goBack()}>取消</Button>
                            {
                                this.state.workFlowData && this.state.workFlowData.allowForward == 1 ?
                                    <Button className="defaultBtn" onClick={this.toTransmit}>转 发</Button> : null
                            }
                            <Button className="goldBtn" onClick={this.submitVerify}>确认</Button>
                        </div>
                    </div>
                }
                {/*审批记录*/}
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>审批记录</p>
                <WorkFlowRd onRef={ref => this.$WorkFlowRd = ref}/>
                {
                    this.state.showType === 'approvalDetail' &&
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                    </div>

                }
                <Transmit onRef={ref => this.$transmitRef = ref} workflowData={this.state.workFlowData}
                          getOuterRecord={() => this.$WorkFlowRd.getList(record.processId)}/>
            </div>
        );
    }
}

export default AssetsApprovalSubmit;
