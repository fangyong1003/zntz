/* 单户债权管理-查看-计划处置方案信息 */
import React, {Component} from "react";
import {filterThousands, filterQueryString} from '@public/';
import '@/assets/css/public.scss';
import {Input} from "antd";

let {TextArea} = Input;

class DisposalPlanDetail extends Component {
    initAgentApplyList = (record) => {
        let agentApplyList = [];
        let agentList = record.agentApplyList || record.agentList || [];
        if (agentList.length > 0) {
            agentApplyList = agentList.map((item, i) => {
                return <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{item.agentCustomerName}</td>
                    <td>{item.agentMethod}</td>
                    <td>{item.agentRate}</td>
                    <td>{filterThousands(item.agentAmount)}</td>
                    <td>
                        {
                            item.agentFile && (item.agentFile.split(',').map((it, i) =>
                                <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                                   href={it}>{filterQueryString(it)}</a>))
                        }
                    </td>
                </tr>;
            });
        } else {
            agentApplyList.push(
                <tr key={1}>
                    <td colSpan={6} style={{textAlign: 'center'}}>暂无数据</td>
                </tr>
            );
        }
        return agentApplyList;
    };

    render() {
        let record = this.props.record || {};
        let obligorApplyWrapper = record.obligorApplyWrapper || record.obligorWrapper || {};
        let agentApplyList = this.initAgentApplyList(record);

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>计划处置方案信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>计划清收时间</td>
                        <td>{obligorApplyWrapper.planClearTime}</td>
                        <td>处置方式</td>
                        <td>{obligorApplyWrapper.disposalMethod}</td>
                    </tr>
                    <tr>
                        <td>处置类型</td>
                        <td>{obligorApplyWrapper.disposalType}</td>
                        <td>预计交易金额（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.preTransAmount)}</td>
                    </tr>
                    <tr>
                        <td>是否代理处置</td>
                        <td colSpan={3}>{obligorApplyWrapper.agentDisposalTagStr}</td>
                    </tr>
                    <tr>
                        <td>尽调报告</td>
                        <td colSpan={3}>
                            {
                                obligorApplyWrapper.debtReport && (obligorApplyWrapper.debtReport.split(',').map((it, i) =>
                                    <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    <tr>
                        <td>处置方案</td>
                        <td colSpan={3}>
                            <TextArea value= {obligorApplyWrapper.disposalPlan} readOnly bordered={false} autoSize style={{paddingLeft:'0'}}/>
                        </td>
                    </tr>
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>代理信息</p>
                <table className="commonTableLine commonTableFixed">
                    <tbody>
                    <tr className="titleLine">
                        <td style={{width: '70px'}}>序号</td>
                        <td>代理机构</td>
                        <td>代理方式</td>
                        <td>代理费率（%）</td>
                        <td>代理金额（元）</td>
                        <td>委托代理协议</td>
                    </tr>
                    {agentApplyList}
                    </tbody>
                </table>
            </div>
        );
    }
}

export default DisposalPlanDetail;
