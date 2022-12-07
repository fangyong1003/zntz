/* 项目申请-不良资产-配资处置申请-查看-展期 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import {filterQueryString} from '@public/';
import DisposalExtensionDetailBasic from "@/components/project/disposal/detail/disposalExtensionDetailBasic";
import SpicialNode from '@view/project/SpicialNode.jsx';

class DisposalExtensionDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    render() {
        let record = this.props.record || {};
        let {projectBaseDTO = {}, projectExtensionDetailsDTO = {}} = record;

        return (
            <div>
                <DisposalExtensionDetailBasic projectExtensionDetailsDTO={projectExtensionDetailsDTO}/>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>材料附件</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>展期还款说明书</td>
                        <td colSpan={3}>
                            {
                                projectExtensionDetailsDTO.voucher && (projectExtensionDetailsDTO.voucher.split(',').map((it, i) =>
                                    <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    <tr>
                        <td>其他资料</td>
                        <td colSpan={3}>
                            {
                                projectBaseDTO.otherReport && (projectBaseDTO.otherReport.split(',').map((it, i) =>
                                    <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    {/*<SpicialNode listType={this.props.listType} workflowData={this.props.parWorkflowData}*/}
                    {/*             detailMsg={record}/>*/}
                    </tbody>
                </table>
            </div>
        );
    }
}

export default DisposalExtensionDetail;
