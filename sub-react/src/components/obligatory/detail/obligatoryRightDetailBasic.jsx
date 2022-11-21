/* 单户债权管理-查看-基本信息 */
import React, {Component} from 'react';
import {Button} from 'antd';
import '@/assets/css/public.scss';
import {filterQueryString} from '@public/';
import ObligorDetail from "@/components/obligatory/detail/obligorDetail";
import ObligatoryDetail from "@/components/obligatory/detail/obligatoryDetail";
import DisposalDetail from "@/components/obligatory/detail/disposalDetail";
import DisposalPlanDetail from "@/components/obligatory/detail/disposalPlanDetail";

class ObligatoryRightDetailBasic extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    initRelevantPersonApplyList = (record) => {
        let relevantPersonApplyList = [];
        let list = record.relevantPersonApplyList || record.relevantPersonList || [];
        if (list && list.length > 0) {
            relevantPersonApplyList = list.map((item, i) => {
                return <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{item.personType}</td>
                    <td>{item.personName}</td>
                    <td>{item.personContact}</td>
                    <td>{item.remark}</td>
                </tr>;
            });
        } else {
            relevantPersonApplyList.push(
                <tr key={1}>
                    <td colSpan={5} style={{textAlign: 'center'}}>暂无数据</td>
                </tr>
            );
        }
        return relevantPersonApplyList;
    };

    render() {
        let record = this.props.record || {};
        let obligorApplyWrapper = record.obligorApplyWrapper || record.obligorWrapper || {};
        let relevantPersonApplyList = this.initRelevantPersonApplyList(record);

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>资产包信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>所属资产包</td>
                        <td colSpan={3}>{obligorApplyWrapper.assetsName}</td>
                    </tr>
                    </tbody>
                </table>
                {/*债务人基本信息,对外投资信息,主债务人其他资产信息*/}
                <ObligorDetail record={record}/>
                {/*债权基本信息*/}
                <ObligatoryDetail obligorApplyWrapper={obligorApplyWrapper}/>
                {/*处置价值信息*/}
                <DisposalDetail obligorApplyWrapper={obligorApplyWrapper}/>
                <div>
                    <p className="fullScreenTitle" style={{margin: '20px 0'}}>相关人员</p>
                    <table className="commonTableLine commonTableFixed">
                        <tbody>
                        <tr className="titleLine">
                            <td style={{width: '70px'}}>序号</td>
                            <td>相关人员类型</td>
                            <td>姓名</td>
                            <td>联系方式</td>
                            <td>备注</td>
                        </tr>
                        {relevantPersonApplyList}
                        </tbody>
                    </table>
                </div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>材料信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>借款合同</td>
                        <td colSpan={3}>
                            {
                                obligorApplyWrapper.loanContract && (obligorApplyWrapper.loanContract.split(',').map((it, i) =>
                                    <a target="_blank" style={{marginRight: 10}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    <tr>
                        <td>债转公告</td>
                        <td colSpan={3}>
                            {
                                obligorApplyWrapper.debtTransNotice && (obligorApplyWrapper.debtTransNotice.split(',').map((it, i) =>
                                    <a target="_blank" style={{marginRight: 10}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    <tr>
                        <td>裁判文书</td>
                        <td colSpan={3}>
                            {
                                obligorApplyWrapper.adjudicativeDoc && (obligorApplyWrapper.adjudicativeDoc.split(',').map((it, i) =>
                                    <a target="_blank" style={{marginRight: 10}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    <tr>
                        <td>权证</td>
                        <td colSpan={3}>
                            {
                                obligorApplyWrapper.warrantFile && (obligorApplyWrapper.warrantFile.split(',').map((it, i) =>
                                    <a target="_blank" style={{marginRight: 10}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    <tr>
                        <td>其他债权资料</td>
                        <td colSpan={3}>
                            {
                                obligorApplyWrapper.otherDebtFile && (obligorApplyWrapper.otherDebtFile.split(',').map((it, i) =>
                                    <a target="_blank" style={{marginRight: 10}} className="goldLink"
                                       href={it}>{filterQueryString(it)}</a>))
                            }
                        </td>
                    </tr>
                    </tbody>
                </table>
                {/*计划处置方案信息,代理信息*/}
                <DisposalPlanDetail record={record}/>
                {/*{*/}
                {/*    this.props.showType !== 'assetPackage' &&*/}
                {/*    <div className="FuscreenFooter">*/}
                {/*        <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>*/}
                {/*    </div>*/}

                {/*}*/}
            </div>
        );
    }
}

export default ObligatoryRightDetailBasic;
