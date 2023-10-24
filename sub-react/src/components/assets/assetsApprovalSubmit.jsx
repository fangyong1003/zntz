/* 资产审批-审批/查看 */
import React, { Component } from 'react';
import { Button, message } from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import WorkflowVerify from '@components/workFlow/WorkflowVerify';
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord';
import Transmit from '@/components/workFlow/Transmit';
import TurnBack from '@/components/workFlow/TurnBack.jsx';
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
        workFlow: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record, showType) => {
        this.setState({ record: record, showType: showType }, () => {
            this.getDetail(record).then((detail) => {
                if (detail) {
                    if (record.buzCode === 'ASSETS_PACKAGE_ADD' || record.buzCode === 'ASSETS_PACKAGE_UPDATE' || record.buzCode === 'OBLIGOR_ADD' || record.buzCode === 'OBLIGOR_UPDATE' || record.buzCode === 'OBLIGOR_REPAY_CONFIRM' || record.buzCode === 'OBLIGOR_SINGLE_LIQUIDATE' || record.buzCode === 'OBLIGOR_WRITE_OFF') {
                        //资产包新建/信息变更、单户债权新建/修改、单户债权回款确认、单户债权单户清收、单户债权销账
                        this.setState({ detail: detail });
                    } else if (record.buzCode === 'OBLIGOR_WARRANT_ADD' || record.buzCode === 'OBLIGOR_WARRANT_UPDATE') {//担保品新建/修改
                        this.$WarrantDetail.init(detail);
                    } else if (record.buzCode === 'OBLIGOR_TRANS') {//单户债权转让
                        this.$TransDetail.init(detail);
                    }
                }
            });
            if (showType === 'approval') {
                this.getWorkFlow(record.taskId);
                
            }
            this.$WorkFlowRd1.getList(record.procInstId); //审批记录
        });
    };
    getWorkFlow = (taskId) => {
        API.GET('/common/v1/workflow/task/detail', { taskId: taskId, status: 'todo' }).then((res) => {
            if (res.code === '000000') {
                this.setState({
                    workFlow: res.data,
                }, () => {
                    this.$WorkflowVerify.getWorkflowData(this.state.workFlow);  //审批操作项加载
                });
            } else {
                message.error(res.msg);
            }
        });
    };
    getDetail = (record) => {
        let url = '';
        let params = { applyId: record.businessPrimaryKey };
        if (record.buzCode === 'ASSETS_PACKAGE_ADD' || record.buzCode === 'ASSETS_PACKAGE_UPDATE') {//新建、信息变更
            url = `/${API.ApiPath}/v1/assets/apply/detail`;
        } else if (record.buzCode === 'OBLIGOR_ADD' || record.buzCode === 'OBLIGOR_UPDATE' || record.buzCode === 'OBLIGOR_REPAY_CONFIRM' || record.buzCode === 'OBLIGOR_SINGLE_LIQUIDATE' || record.buzCode === 'OBLIGOR_WRITE_OFF') {
            //单户债权新建/修改、单户债权回款确认、单户债权单户清收、单户债权销账
            url = `/${API.ApiPath}/v1/obligor/apply/detail`;
        } else if (record.buzCode === 'OBLIGOR_TRANS') {//单户债权转让
            url = `/${API.ApiPath}/v1/obligor/trans/apply/detail`;
        } else if (record.buzCode === 'OBLIGOR_WARRANT_ADD' || record.buzCode === 'OBLIGOR_WARRANT_UPDATE') {//担保品新建/修改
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
    // submitVerify = async () => {
    //     let verifyData = await this.$WorkflowVerify.submitForm();
    //     verifyData.applyId = this.state.record.businessPrimaryKey;
    //     verifyData.wfType = this.state.record.type;
    //     API.POST(`/${API.ApiPath}/v1/assets/common/approval/execute`, verifyData).then(res => {
    //         if (res.code === '000000') {
    //             this.props.goBack(true);
    //             message.success(res.msg);
    //         } else {
    //             message.error(res.msg);
    //         }
    //     });
    // };
    submitVerify = async (result) => {
        try {
            this.setState({ loading: true });
            let url = `/${API.ApiPath}/v1/assets/common/approval/execute`;
            if (result === 'back') {
                this.toTurnBack(url, this.state.workFlow);
                this.setState({ loading: false });
                return;
            }
            let verifyData = await this.$WorkflowVerify.submitForm();
            verifyData.applyId = this.state.record.businessPrimaryKey;
            verifyData.wfType = this.state.record.type;
            verifyData.taskResult = result;
            API.POST(url, verifyData).then(res => {
                this.setState({ loading: false });
                if (res.code === '000000') {
                    this.props.goBack(true);
                    message.success(res.msg);
                } else {
                    message.error(res.msg);
                }
            });
        } catch (e) {
            this.setState({ loading: false });
        }
    };

    toTransmit = () => {//转发
        this.$transmitRef.openDialog();
    };
    toTurnBack = (url, workflowData) => {
        this.$turnbackRef.openDialog(url, workflowData);
    };
    render() {
        let record = this.state.record || {};
        let detail = this.state.detail || {};
        return (
            <div className="fullScreenModal">
                {/*资产包新建/修改*/
                    (record.type === 'ASSETS_PACKAGE_ADD' || record.type === 'ASSETS_PACKAGE_UPDATE') &&
                    <AssetPackageDetailBasic record={detail} />
                }
                {/*单户债权新建/修改*/
                    (record.type === 'OBLIGOR_ADD' || record.type === 'OBLIGOR_UPDATE') &&
                    <ObligatoryRightDetailBasic record={detail} />
                }
                {/*担保品新建/修改*/
                    (record.type === 'OBLIGOR_WARRANT_ADD' || record.type === 'OBLIGOR_WARRANT_UPDATE') &&
                    <WarrantDetail onRef={ref => this.$WarrantDetail = ref} showType="warrantApproval" />
                }
                {/*单户债权回款确认*/
                    record.type === 'OBLIGOR_REPAY_CONFIRM' &&
                    <DisposalRepayDetail record={detail} />
                }
                {/*单户债权单户清收*/
                    record.type === 'OBLIGOR_SINGLE_LIQUIDATE' &&
                    <DisposalLiquidateDetail record={detail} />
                }
                {/*单户债权销账*/
                    record.type === 'OBLIGOR_WRITE_OFF' &&
                    <DisposalWriteOffDetail record={detail} />
                }
                {/*单户债权转让*/
                    record.type === 'OBLIGOR_TRANS' &&
                    <TransDetail onRef={ref => this.$TransDetail = ref} showType="approval" />
                }
                {/*审批*/
                    this.state.showType === 'approval' &&
                    <div>
                        <WorkflowVerify onRef={ref => this.$WorkflowVerify = ref} />
                        <div className="FuscreenFooter">
                            {(this.state.workFlow.executePermissionList || []).map(item => <Button key="{item.code}" className="goldBtn" onClick={() => this.submitVerify(item.code)} loading={this.state.loading}>{item.name}</Button>)
                            }
                            <Button key="transfer" className="goldBtn" onClick={this.toTransmit} loading={this.state.loading}>转发</Button>
                            <Button key="cancel" className="defaultBtn" onClick={() => this.props.goBack()}>关闭</Button>
                        </div>
                    </div>
                }
                {/*审批记录*/}
                <p className="fullScreenTitle" style={{ margin: '20px 0' }}>审批记录</p>
                <WorkFlowRd onRef={ref => this.$WorkFlowRd1 = ref} />
                {
                    // this.state.showType === 'approvalDetail' &&
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                    </div>

                }
                    <Transmit onRef={ref => this.$transmitRef = ref} workflowData={this.state.workFlow} closeModal={() => {this.closeModal();}} getOuterRecord={() => this.$WorkFlowRd.getList(record.procInstId)} />
                    <TurnBack onRef={ref => this.$turnbackRef = ref} workflowData={this.state.workFlow} closeModal={() => {this.closeModal();}}/>
            </div>
        );
    }
}

export default AssetsApprovalSubmit;
