/* 项目申请-不良资产配资类-查看-基本信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import {filterQueryString} from '@public/';
import AllotmentDetailTrans from "@/components/project/detail/allotmentDetailTrans";
import DisposalExtensionDetailBasic from "@/components/project/disposal/detail/disposalExtensionDetailBasic";
import SpicialNode from '@view/project/SpicialNode.jsx';

class AllotmentDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    render() {
        let record = this.props.record || {};
        let {
            projectBaseDTO = {},
            projectAllotmentDetailsDTO = {},
            projectFinancingDTO = {},
            projectExtensionDetailsDTOS = []
        } = record;
        let uploadFileArray = [
            {key: '1', formLabel: '尽调报告', formName: 'dueDiligenceReport', node: projectBaseDTO},
            {key: '2', formLabel: '项目资料', formName: 'projectMaterialReport', node: projectBaseDTO},
            {key: '3', formLabel: '补充资料', formName: 'supplementInfo', node: projectAllotmentDetailsDTO},
            {key: '4', formLabel: '配置人资料', formName: 'configInfo', node: projectAllotmentDetailsDTO},
            {key: '5', formLabel: '债权持有人资料', formName: 'debtOwnerInfo', node: projectAllotmentDetailsDTO},
            {key: '6', formLabel: '其他资料', formName: 'otherReport', node: projectBaseDTO}
        ];

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>配资人基本信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>配资人</td>
                        <td>{projectFinancingDTO.financingCustomerName}</td>
                        <td>配资人证件类型</td>
                        <td>{projectFinancingDTO.financingCustomerType}</td>
                    </tr>
                    <tr>
                        <td>配资人证件号</td>
                        <td>{projectFinancingDTO.financingCustomerIdNo}</td>
                        <td>法定代表人</td>
                        <td>{projectFinancingDTO.legalCustomerName}</td>
                    </tr>
                    <tr>
                        <td>法定代表人证件号</td>
                        <td>{projectFinancingDTO.legalCustomerIdNo}</td>
                        <td>实际控制人</td>
                        <td>{projectFinancingDTO.controlCustomerName}</td>
                    </tr>
                    <tr>
                        <td>实际控制人证件号</td>
                        <td colSpan={3}>{projectFinancingDTO.controlCustomerIdNo}</td>
                    </tr>
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>交易信息</p>
                <AllotmentDetailTrans record={record}/>
                {
                    projectExtensionDetailsDTOS.length > 0 &&
                    projectExtensionDetailsDTOS.map((projectExtensionDetailsDTO, index) =>
                        <DisposalExtensionDetailBasic key={index}
                                                      projectExtensionDetailsDTO={projectExtensionDetailsDTO}/>)
                }
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>材料附件</p>
                <table className="commonTable">
                    <tbody>
                    {
                        uploadFileArray.map(item => (
                            <tr key={item.key}>
                                <td>{item.formLabel}</td>
                                <td colSpan={3}>
                                    {
                                        item.node[item.formName] && (item.node[item.formName].split(',').map((it, i) =>
                                            <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                                               href={it}>{filterQueryString(it) ? filterQueryString(it) : ''}</a>))
                                    }
                                </td>
                            </tr>
                        ))
                    }
                    <SpicialNode listType={this.props.listType} workflowData={this.props.parWorkflowData}
                                 detailMsg={projectBaseDTO}/>
                    </tbody>
                </table>
            </div>
        );
    }
}

export default AllotmentDetail;
