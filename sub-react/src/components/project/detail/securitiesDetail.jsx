/* 项目申请-不良资产次级档证券收购-查看-基本信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import {filterQueryString, filterThousands} from '@public/';
import Big from "big.js";
import {Input} from "antd";
import moment from 'moment';
import SpicialNode from '@view/project/SpicialNode.jsx';

let {TextArea} = Input;

class SecuritiesDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    getScaleTr = (type, securitiesDetails) => {
        return (
            <tr key={type}>
                <td>{type === 'first' ? '优先档' : '次级档'}</td>
                <td>{securitiesDetails[`${type}Scale`]}</td>
                <td>{securitiesDetails[`${type}Ratio`]}</td>
                <td>{securitiesDetails[`${type}Rate`]}</td>
                <td>{securitiesDetails[`${type}PreEndDate`] && moment(securitiesDetails[`${type}PreEndDate`]).format('YYYY-MM-DD')}</td>
                <td>{securitiesDetails[`${type}LegalEndDate`] && moment(securitiesDetails[`${type}LegalEndDate`]).format('YYYY-MM-DD')}</td>
                <td>{securitiesDetails[`${type}CreditLevel`]}</td>
            </tr>
        );
    };
    initScale = (securitiesDetails) => {
        let firstScale = this.getScaleTr('first', securitiesDetails);
        let secondScale = this.getScaleTr('second', securitiesDetails);
        let totalScale = new Big(securitiesDetails.firstScale || 0).plus(new Big(securitiesDetails.secondScale || 0)).toFixed(2);
        let totalRatio = new Big(securitiesDetails.firstRatio || 0).plus(new Big(securitiesDetails.secondRatio || 0)).toFixed(2);
        let total = <tr key="total">
            <td>合计</td>
            <td>{filterThousands(totalScale)}</td>
            <td>{filterThousands(totalRatio)}</td>
            <td>——</td>
            <td>——</td>
            <td>——</td>
            <td>——</td>
        </tr>;
        return [firstScale, secondScale, total];
    };

    render() {
        let record = this.props.record || {};
        let {projectBaseDTO = {}, projectSecuritiesAcquisitionDetailsDTO: securitiesAcquisition = {}} = record;
        let uploadFileArray = [
            {key: '1', formLabel: '尽调报告', formName: 'dueDiligenceReport', node: projectBaseDTO},
            {key: '2', formLabel: '项目资料', formName: 'projectMaterialReport', node: projectBaseDTO},
            {key: '3', formLabel: '补充资料', formName: 'supplementInfo', node: securitiesAcquisition},
            {key: '4', formLabel: '交易对手资料', formName: 'transInfo', node: securitiesAcquisition},
            {key: '5', formLabel: '其他资料', formName: 'otherReport', node: projectBaseDTO}
        ];

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>ABS发行基本信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>发行规模（元）</td>
                        <td>{filterThousands(securitiesAcquisition.issueScale)}</td>
                        <td>优先档收购金额（元）</td>
                        <td>{filterThousands(securitiesAcquisition.firstAmount)}</td>
                    </tr>
                    <tr>
                        <td>次级档收购金额（元）</td>
                        <td>{filterThousands(securitiesAcquisition.secondAmount)}</td>
                        <td>我司拟收购总额（元）</td>
                        <td>{filterThousands(projectBaseDTO.amount)}</td>
                    </tr>
                    <tr>
                        <td>贷款服务机构</td>
                        <td>{securitiesAcquisition.loanServiceCompany}</td>
                        <td>发行人</td>
                        <td>{securitiesAcquisition.publisher}</td>
                    </tr>
                    <tr>
                        <td>牵头主承销商</td>
                        <td>{securitiesAcquisition.leadDistributor}</td>
                        <td>联席主承销售商</td>
                        <td>{securitiesAcquisition.mainDistributor}</td>
                    </tr>
                    <tr>
                        <td>信用评级机构</td>
                        <td>{securitiesAcquisition.creditLevelCompany}</td>
                        <td>预计信托设立日</td>
                        <td>{securitiesAcquisition.preTrustCreateDate && moment(securitiesAcquisition.preTrustCreateDate).format('YYYY-MM-DD')}</td>
                    </tr>
                    <tr>
                        <td>备注</td>
                        <td colSpan={3}>
                            <TextArea value={securitiesAcquisition.remark} readOnly bordered={false}
                                      autoSize style={{paddingLeft: '0'}}/>
                        </td>
                    </tr>
                    </tbody>
                </table>
                <table className="commonTableLine commonTableFixed" style={{marginTop: '20px'}}>
                    <tbody>
                    <tr className="titleLine">
                        <td style={{width: '100px'}}>分层结构</td>
                        <td>发行金额（元）</td>
                        <td>占比（%）</td>
                        <td>发行利率（%/年）</td>
                        <td>预期到期日</td>
                        <td>法定到期日</td>
                        <td>最高信用评级</td>
                    </tr>
                    {this.initScale(securitiesAcquisition)}
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>ABS基础资产池信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>初始起算日</td>
                        <td>{securitiesAcquisition.initStartDate && moment(securitiesAcquisition.initStartDate).format('YYYY-MM-DD')}</td>
                        <td>贷款笔数</td>
                        <td>{securitiesAcquisition.loanNum}</td>
                    </tr>
                    <tr>
                        <td>借款人户数</td>
                        <td>{securitiesAcquisition.loanHouseholdNum}</td>
                        <td>资产池未偿本息费余额（元）</td>
                        <td>{filterThousands(securitiesAcquisition.notRepayBalance)}</td>
                    </tr>
                    <tr>
                        <td>资产池未偿本金费余额（元）</td>
                        <td>{filterThousands(securitiesAcquisition.notRepayPrincipal)}</td>
                        <td>资产池未偿利息费余额（元）</td>
                        <td>{filterThousands(securitiesAcquisition.notRepayInterest)}</td>
                    </tr>
                    <tr>
                        <td>预计回收总金额（元）</td>
                        <td>{filterThousands(securitiesAcquisition.preRecoveryTotalAmount)}</td>
                        <td>预计五年回收总金额（元）</td>
                        <td>{filterThousands(securitiesAcquisition.fiveYearRecoveryTotalAmount)}</td>
                    </tr>
                    <tr>
                        <td>单笔贷款最大未偿本息费余额（元）</td>
                        <td>{filterThousands(securitiesAcquisition.singleNotRepayBalance)}</td>
                        <td>单笔贷款平均本息费余额（元）</td>
                        <td>{filterThousands(securitiesAcquisition.singleNotRepayAverageBalance)}</td>
                    </tr>
                    <tr>
                        <td>抵押贷款金额占比（%）</td>
                        <td>{securitiesAcquisition.mortgageRatio}</td>
                        <td>初始抵押倍数</td>
                        <td>{securitiesAcquisition.initMortgageMultiple}</td>
                    </tr>
                    <tr>
                        <td>入池抵押倍数</td>
                        <td colSpan={3}>{securitiesAcquisition.poolMortgageMultiple}</td>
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

export default SecuritiesDetail;
