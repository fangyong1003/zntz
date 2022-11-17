/* 项目申请-不良资产收购-查看-基本信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import {filterQueryString, filterThousands} from '@public/';

class AcquisitionDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    formatDebtTransNum = (debtTransNum) => {
        return debtTransNum === '1' ? '一手包' : '二手包'
    }

    render() {
        let record = this.props.record || {};
        let {projectBaseDTO = {}, projectAcquisitionDetailsDTO = {}} = record;
        let uploadFileArray = [
            {key: '1', formLabel: '尽调报告', formName: 'dueDiligenceReport', node: projectBaseDTO},
            {key: '2', formLabel: '项目资料', formName: 'projectMaterialReport', node: projectBaseDTO},
            {key: '3', formLabel: '补充资料', formName: 'supplementInfo', node: projectAcquisitionDetailsDTO},
            {key: '4', formLabel: '交易对手资料', formName: 'transInfo', node: projectAcquisitionDetailsDTO},
            {key: '5', formLabel: '其他资料', formName: 'otherReport', node: projectBaseDTO}
        ];

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>交易信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>交易金额（元）</td>
                        <td>{filterThousands(projectBaseDTO.amount)}</td>
                        <td>债权本息总额（元）</td>
                        <td>{filterThousands(projectAcquisitionDetailsDTO.obligorAmount)}</td>
                    </tr>
                    <tr>
                        <td>抵押债权总额（元）</td>
                        <td>{filterThousands(projectAcquisitionDetailsDTO.obligorMaxAmount)}</td>
                        <td>抵押物评估总额（元）</td>
                        <td>{filterThousands(projectAcquisitionDetailsDTO.obligorNewAmount)}</td>
                    </tr>
                    <tr>
                        <td>拟收购日期</td>
                        <td>{projectAcquisitionDetailsDTO.preAcquisitionDate}</td>
                        <td>提受让基准日</td>
                        <td>{projectAcquisitionDetailsDTO.transBaseDate}</td>
                    </tr>
                    <tr>
                        <td>拟收购方式</td>
                        <td>{projectAcquisitionDetailsDTO.acquisitionMethod}</td>
                        <td>付款方式</td>
                        <td>{projectAcquisitionDetailsDTO.paymentMethod}</td>
                    </tr>
                    <tr>
                        <td>债权流转次数</td>
                        <td colSpan={3}>{this.formatDebtTransNum(projectAcquisitionDetailsDTO.debtTransNum)}</td>
                    </tr>
                    <tr>
                        <td>分期付款计划</td>
                        <td colSpan={3}>{projectAcquisitionDetailsDTO.paymentPlan}</td>
                    </tr>
                    </tbody>
                </table>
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
                                            <a target="_blank" style={{marginRight: 10}} className="goldLink"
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

export default AcquisitionDetail;
