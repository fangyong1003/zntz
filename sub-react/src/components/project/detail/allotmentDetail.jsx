/* 项目申请-不良资产配资类-查看-基本信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import {filterQueryString, filterThousands} from '@public/';
import AllotmentDetailTrans from "@/components/project/detail/allotmentDetailTrans";

class AllotmentDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    render() {
        let record = this.props.record || {};
        let {projectBaseDTO = {}, projectAllotmentDetailsDTO = {}, projectFinancingDTO = {}} = record;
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
                        <td>{projectFinancingDTO.financingLegalName}</td>
                    </tr>
                    <tr>
                        <td>法定代表人证件号</td>
                        <td>{projectFinancingDTO.financingLegalIdNo}</td>
                        <td>实际控制人</td>
                        <td>{projectFinancingDTO.financingActualIdNo}</td>
                    </tr>
                    <tr>
                        <td>实际控制人证件号</td>
                        <td colSpan={3}>{projectFinancingDTO.financingActualIdNo}</td>
                    </tr>
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>交易信息</p>
                <AllotmentDetailTrans record={record}/>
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
                                            <a key={i} target="_blank" style={{marginRight: 10}} className="goldLink"
                                               href={it}>{filterQueryString(it) ? filterQueryString(it) : ''}</a>))
                                    }
                                </td>
                            </tr>
                        ))
                    }
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>申请信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>增信措施</td>
                        <td colSpan="3">{projectAllotmentDetailsDTO.creditMethod}</td>
                    </tr>
                    <tr>
                        <td>退出方案</td>
                        <td colSpan="3">{projectAllotmentDetailsDTO.exitMethod}</td>
                    </tr>
                    <tr>
                        <td>特殊事项</td>
                        <td colSpan="3">{projectBaseDTO.specialRemark}</td>
                    </tr>
                    <tr>
                        <td>申请说明</td>
                        <td colSpan="3">{projectBaseDTO.processRemark}</td>
                    </tr>
                    </tbody>
                </table>
            </div>
        );
    }
}

export default AllotmentDetail;
