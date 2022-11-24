/* 我的日志-审批/查看 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import * as API from '@/api/index';
import {filterQueryString} from '@public/';
import {Button, message} from "antd";
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx';
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord.jsx';

class WorkLogDetail extends Component {
    state = {
        showType: '',
        record: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (showType) => {
        this.setState({showType: showType}, () => {
            if (showType === 'workApproval') {
                this.$WorkflowVerify && this.$WorkflowVerify.getWorkflowData(this.props.record);
            }
            this.$WorkFlowRd && this.$WorkFlowRd.getList(this.props.record.processId);
        });
    };
    submitVerify = async () => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.applyId = this.props.record.id || this.props.record.businessPrimaryKey;
        API.POST(`/${API.ApiPath}/v1/work/log/approval/execute`, verifyData).then(res => {
            if (res.code === '000000') {
                this.props.goBack(true);
                message.success(res.msg);
            } else {
                message.error(res.msg);
            }
        });
    };

    render() {
        let record = this.props.record;
        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>基本信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>所属资产包名称</td>
                        <td>{record.assetsName}</td>
                        <td>日志类型</td>
                        <td>{record.operationTypeStr}</td>
                    </tr>
                    {
                        record.operationType === 'LOG' ?
                            <>
                                <tr>
                                    <td>债务人名称</td>
                                    <td>{record.obligorName}</td>
                                    <td>更新人</td>
                                    <td>{record.applyOperatorName}</td>
                                </tr>
                                <tr>
                                    <td>更新时间</td>
                                    <td colSpan="3">{record.updateTime}</td>
                                </tr>
                            </> :
                            <>
                                <tr>
                                    <td>更新人</td>
                                    <td>{record.applyOperatorName}</td>
                                    <td>更新时间</td>
                                    <td>{record.updateTime}</td>
                                </tr>
                            </>
                    }
                    </tbody>
                </table>
                {
                    record.operationType === 'LOG' ?
                        <>
                            <p className="fullScreenTitle" style={{margin: '20px 0'}}>日志内容</p>
                            <table className="commonTable">
                                <tbody>
                                <tr>
                                    <td>内容</td>
                                    <td colSpan="3">{record.content}</td>
                                </tr>
                                <tr>
                                    <td>难点</td>
                                    <td colSpan="3">{record.difficulty}</td>
                                </tr>
                                <tr>
                                    <td>下一步计划</td>
                                    <td colSpan="3">{record.nextPlan}</td>
                                </tr>
                                <tr>
                                    <td>备注</td>
                                    <td colSpan="3">{record.remark}</td>
                                </tr>
                                </tbody>
                            </table>
                        </> :
                        <>
                            <p className="fullScreenTitle" style={{margin: '20px 0'}}>简报内容</p>
                            <table className="commonTable">
                                <tbody>
                                <tr>
                                    <td>工作简报</td>
                                    <td colSpan="3">
                                        {
                                            record.workFile && (record.workFile.split(',').map((it, i) =>
                                                <a key={i} target="_blank" style={{display: 'block'}}
                                                   className="goldLink"
                                                   href={it}>{filterQueryString(it)}</a>))
                                        }
                                    </td>
                                </tr>
                                <tr>
                                    <td>备注</td>
                                    <td colSpan="3">{record.remark}</td>
                                </tr>
                                </tbody>
                            </table>
                        </>
                }
                {
                    this.state.showType === 'workDetail' ?
                        <div>
                            {/*审批记录*/}
                            <p className="fullScreenTitle" style={{margin: '20px 0'}}>审批记录</p>
                            <WorkFlowRd onRef={ref => this.$WorkFlowRd = ref}/>
                            <div className="FuscreenFooter">
                                <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                            </div>
                        </div> :
                        <div>
                            <WorkflowVerify onRef={ref => this.$WorkflowVerify = ref}/>
                            <div className="FuscreenFooter">
                                <Button className="defaultBtn" onClick={() => this.props.goBack()}>取消</Button>
                                <Button className="goldBtn" onClick={this.submitVerify}>确认</Button>
                            </div>
                            <p className="fullScreenTitle" style={{margin: '20px 0'}}>审批记录</p>
                            <WorkFlowRd onRef={ref => this.$WorkFlowRd = ref}/>
                        </div>
                }
            </div>
        );
    }
}

export default WorkLogDetail;
