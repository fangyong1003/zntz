/* 单户债权管理-转让查看 */
import React, {Component} from 'react';
import {Button} from 'antd';
import '@/assets/css/public.scss';
import {filterQueryString} from '@public/';
import ObligorsForm from "@/components/obligatory/trans/obligorsForm";
import AssigneeCustomerDetail from "@/components/obligatory/trans/detail/assigneeCustomerDetail";
import AssignorCustomerDetail from "@/components/obligatory/trans/detail/assignorCustomerDetail";
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord.jsx';

class TransDetail extends Component {
    state = {
        record: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        this.setState({record: record});
        this.$ObligorsForm && this.$ObligorsForm.init(record);
        if (this.props.showType === 'obligatory') {
            this.$WorkFlowRd && this.$WorkFlowRd.getList(record.processId);
        }
    };

    render() {
        let record = this.state.record || {};
        return (
            <div className={this.props.showType === 'approval' ? '' : "fullScreenModal"}>
                <div>
                    <p className="fullScreenTitle">基础信息</p>
                    <table className="commonTable">
                        <tbody>
                        <tr>
                            <td>所属项目</td>
                            <td>{record.projectName}</td>
                            <td>处置方式</td>
                            <td>{record.operationType === 'TRANS' ? '转让' : record.operationType}</td>
                        </tr>
                        </tbody>
                    </table>
                </div>
                {/*转让债权信息*/}
                <ObligorsForm onRef={ref => this.$ObligorsForm = ref} showType="detail"/>
                {/*债权转让信息*/}
                <AssigneeCustomerDetail record={record}/>
                {/*委托人基本信息*/}
                <AssignorCustomerDetail record={record}/>
                {/*材料附件*/}
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>材料附件</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>申请报告</td>
                        <td colSpan={3}>
                            {
                                record.applyFile && (record.applyFile.split(',').map((it, i) =>
                                    <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    <tr>
                        <td>转让协议</td>
                        <td colSpan={3}>
                            {
                                record.transAgreement && (record.transAgreement.split(',').map((it, i) =>
                                    <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    <tr>
                        <td>其他材料</td>
                        <td colSpan={3}>
                            {
                                record.otherFile && (record.otherFile.split(',').map((it, i) =>
                                    <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    </tbody>
                </table>
                {
                    this.props.showType === 'obligatory' &&
                    <div>
                        <p className="fullScreenTitle" style={{margin: '20px 0'}}>审批记录</p>
                        <WorkFlowRd onRef={ref => this.$WorkFlowRd = ref}/>
                        <div className="FuscreenFooter">
                            <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                        </div>
                    </div>
                }
            </div>
        );
    }
}

export default TransDetail;
