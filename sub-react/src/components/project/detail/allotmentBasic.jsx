/* 项目申请-不良资产-查看-基本信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import SpicialNode from '@view/project/SpicialNode.jsx';
import AllotmentDetail from "@/components/project/detail/allotmentDetail";
import AcquisitionDetail from "@/components/project/detail/acquisitionDetail";
import SecuritiesDetail from "@/components/project/detail/securitiesDetail";
import ManageDetail from "@/components/project/detail/manageDetail";

class AllotmentBasic extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    getAllotment = (typeDetail) => {
        return typeDetail === 'ALLOTMENT_BUYBACK' || typeDetail === 'ALLOTMENT_REAL_RIGHT' || typeDetail === 'ALLOTMENT_MANAGEMENT' || typeDetail === 'ALLOTMENT_OTHER';
    };
    getProjectBase = (record) => {
        let projectBaseDTO = record.projectBaseDTO || {};
        if (this.getAllotment(projectBaseDTO.typeDetail)) {
            return record.projectAllotmentDetailsDTO;
        } else if (projectBaseDTO.typeDetail === 'PA_ACQUISITION') {
            return record.projectAcquisitionDetailsDTO;
        } else if (projectBaseDTO.typeDetail === 'PA_SUBORDINATED_BOND') {
            return record.projectSecuritiesAcquisitionDetailsDTO;
        } else if (projectBaseDTO.typeDetail === 'PA_ADMINISTRATION' || projectBaseDTO.typeDetail === 'PA_PASSAGEWAY') {
            return record.projectManageDetailsDTO;
        }
    };
    initPersonApplyList = (personDetails) => {
        let personApplyList = [];
        let list = personDetails.filter(item => item.type === '经办');
        if (list && list.length > 0) {
            personApplyList = list.map((item, i) => {
                return <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{item.operatorName}</td>
                    <td>{item.operatorPhone}</td>
                    <td>{item.remark}</td>
                </tr>;
            });
        } else {
            personApplyList.push(
                <tr key={1}>
                    <td colSpan={4} style={{textAlign: 'center'}}>暂无数据</td>
                </tr>
            );
        }
        return personApplyList;
    };

    render() {
        let record = this.props.details || {};
        let {projectBaseDTO = {}, previousDTO = {}, personDetailsDTOS = []} = record;
        let projectDetails = this.getProjectBase(record) || {};
        let managerList = personDetailsDTOS.filter(item => item.type === '主办');

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>项目基本信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>项目名称</td>
                        <td>{projectBaseDTO.name}</td>
                        <td>项目编号</td>
                        <td>{projectBaseDTO.projectNo}</td>
                    </tr>
                    <tr>
                        <td>金融业务分类</td>
                        <td>{projectBaseDTO.typeStr}</td>
                        <td>二级细分业务</td>
                        <td>{projectBaseDTO.typeDetailStr}</td>
                    </tr>
                    <tr>
                        <td>所含资产包</td>
                        <td>{projectDetails.assetsName}</td>
                        <td>资金用途</td>
                        <td>{projectDetails.purpose}</td>
                    </tr>
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>主办及经办人员信息</p>
                <table className="commonTable" style={{marginBottom: '20px'}}>
                    <tbody>
                    <tr>
                        <td>主办人员</td>
                        <td>{managerList.length > 0 && managerList[0].operatorName}</td>
                        <td>部门</td>
                        <td>{managerList.length > 0 && managerList[0].operatorDeptName}</td>
                    </tr>
                    </tbody>
                </table>
                <table className="commonTableLine commonTableFixed">
                    <tbody>
                    <tr>
                        <td colSpan={4} className="tdTitle">经办人员</td>
                    </tr>
                    <tr className="titleLine">
                        <td style={{width: '70px'}}>序号</td>
                        <td>经办人员</td>
                        <td>联系方式</td>
                        <td>备注</td>
                    </tr>
                    {this.initPersonApplyList(personDetailsDTOS)}
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>交易对手信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>交易对手名称</td>
                        <td>{previousDTO.previousCustomerName}</td>
                        <td>交易对手证件类型</td>
                        <td>{previousDTO.previousCustomerType}</td>
                    </tr>
                    <tr>
                        <td>交易对手证件号</td>
                        <td>{previousDTO.previousCustomerIdNo}</td>
                        <td>法定代表人</td>
                        <td>{previousDTO.legalCustomerName}</td>
                    </tr>
                    <tr>
                        <td>法定代表人证件号</td>
                        <td>{previousDTO.legalCustomerIdNo}</td>
                        <td>实际控制人</td>
                        <td>{previousDTO.controlCustomerName}</td>
                    </tr>
                    <tr>
                        <td>实际控制人证件号</td>
                        <td colSpan={3}>{previousDTO.controlCustomerIdNo}</td>
                    </tr>
                    </tbody>
                </table>
                {/*配资类*/
                    this.getAllotment(projectBaseDTO.typeDetail) &&
                    <AllotmentDetail record={record}/>
                }
                {/*不良资产收购*/
                    projectBaseDTO.typeDetail === 'PA_ACQUISITION' &&
                    <AcquisitionDetail record={record}/>
                }
                {/*不良资产次级档证券收购*/
                    projectBaseDTO.typeDetail === 'PA_SUBORDINATED_BOND' &&
                    <SecuritiesDetail record={record}/>
                }
                {/*通道/管理业务*/
                    (projectBaseDTO.typeDetail === 'PA_ADMINISTRATION' || projectBaseDTO.typeDetail === 'PA_PASSAGEWAY') &&
                    <ManageDetail record={record}/>
                }
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>申请信息</p>
                <table className="commonTable">
                    <tbody>
                    {/*配资类*/
                        this.getAllotment(projectBaseDTO.typeDetail) &&
                        <tr>
                            <td>增信措施</td>
                            <td colSpan="3">{projectDetails.creditMethod}</td>
                        </tr>
                    }
                    {/*配资类、通道/管理业务*/
                        projectBaseDTO.typeDetail !== 'PA_ACQUISITION' && projectBaseDTO.typeDetail !== 'PA_SUBORDINATED_BOND' &&
                        <tr>
                            <td>退出方案</td>
                            <td colSpan="3">{projectDetails.exitMethod}</td>
                        </tr>
                    }
                    <tr>
                        <td>特殊事项</td>
                        <td colSpan="3">{projectBaseDTO.specialRemark}</td>
                    </tr>
                    <tr>
                        <td>申请说明</td>
                        <td colSpan="3">{projectBaseDTO.processRemark}</td>
                    </tr>
                    <SpicialNode listType={this.props.listType} workflowData={this.props.parWorkflowData}
                                 detailMsg={record}/>
                    </tbody>
                </table>
            </div>
        );
    }
}

export default AllotmentBasic;
