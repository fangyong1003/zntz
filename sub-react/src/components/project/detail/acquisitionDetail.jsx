/* 项目申请-不良资产收购-查看-基本信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import {filterQueryString, filterThousands} from '@public/';
import {Input, message} from "antd";
import * as API from '@/api/index';
import SpicialNode from '@view/project/SpicialNode.jsx';

let {TextArea} = Input;

class AcquisitionDetail extends Component {
    state = {
        allotmentAssets: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    getAllotmentAssets = (record) => {
        let projectAcquisitionDetailsDTO = record.projectAcquisitionDetailsDTO || {};
        let assetsNo = projectAcquisitionDetailsDTO.assetsNo;
        return API.GET(`/${API.ApiPath}/v1/project/allotment/assets/details`, {assetsNo: assetsNo}).then(async res => {
            if (res.code === '000000') {
                let data = res.data || {};
                this.setState({allotmentAssets: data});
            } else {
                message.error(res.msg);
            }
        });
    };
    formatDebtTransNum = (debtTransNum) => {
        return debtTransNum === '1' ? '一手包' : '二手包';
    };
    formatAcquisitionMethod = (acquisitionMethod) => {
        switch (acquisitionMethod) {
            case 'AGREEMENT_TRANS':
                return '协议转让';
            case 'AUCTION':
                return '公开竞拍';
            case 'OTHER':
                return '其他';
            default:
                return '';
        }
    };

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
                        <td>{filterThousands(this.state.allotmentAssets.obligorAmount)}</td>
                    </tr>
                    <tr>
                        <td>抵押债权总额（元）</td>
                        <td>{filterThousands(this.state.allotmentAssets.obligorMaxAmount)}</td>
                        <td>抵押物评估总额（元）</td>
                        <td>{filterThousands(this.state.allotmentAssets.obligorNewAmount)}</td>
                    </tr>
                    <tr>
                        <td>拟收购日期</td>
                        <td>{projectAcquisitionDetailsDTO.preAcquisitionDate}</td>
                        <td>受让基准日</td>
                        <td>{projectAcquisitionDetailsDTO.transBaseDate}</td>
                    </tr>
                    <tr>
                        <td>拟收购方式</td>
                        <td>{this.formatAcquisitionMethod(projectAcquisitionDetailsDTO.acquisitionMethod)}</td>
                        <td>付款方式</td>
                        <td>{projectAcquisitionDetailsDTO.paymentMethod}</td>
                    </tr>
                    <tr>
                        <td>债权流转次数</td>
                        <td colSpan={3}>{this.formatDebtTransNum(projectAcquisitionDetailsDTO.debtTransNum)}</td>
                    </tr>
                    <tr>
                        <td>分期付款计划</td>
                        <td colSpan={3}>
                            <TextArea value={projectAcquisitionDetailsDTO.paymentPlan} readOnly bordered={false}
                                      autoSize style={{paddingLeft: '0'}}/>
                        </td>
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

export default AcquisitionDetail;
