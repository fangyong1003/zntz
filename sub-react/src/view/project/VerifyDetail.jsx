import React, {Component} from 'react'
import { Button } from 'antd';
import '@assets/css/public.scss'

import ProjectLgsWtdk from '@view/project/ProjectLgsWtdk.jsx'
import ProjectLgsKzz from '@view/project/ProjectLgsKzz.jsx'
import ProjectLgsKjz from '@view/project/ProjectLgsKjz.jsx'
import ProjectGqFss from '@view/project/ProjectGqFss.jsx'
import ProjectGqEjdt from '@view/project/ProjectGqEjdt.jsx'
import ProjectZqEjtz from '@view/project/ProjectZqEjtz.jsx'
import ProjectjjZqtz from '@view/project/ProjectjjZqtz.jsx'
import AllotmentDisposalDetail from "@/components/project/disposal/detail/allotmentDisposalDetail";
import AllotmentBasic from "@/components/project/detail/allotmentBasic";

import { filterQueryString, dateTime } from '@public/'
export default class VerifyDetail extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    getAllotmentDisposal = (operationType) => {
        return operationType === 'ALLOTMENT_REPAY' || operationType === 'PROJECT_PA_EXTENSION' || operationType === 'PROJECT_PA_ACQUISITION' || operationType === 'PROJECT_PA_OVER'
    };
    init = () => {
        let detailMsg = this.props.detailMsg || {}
        let {projectBaseDTO = {}} = detailMsg;
        if(this.getAllotmentDisposal(projectBaseDTO.operationType)) {
            this.$AllotmentDisposalDetail.init()
        } else {
            if (projectBaseDTO.typeDetail === 'PA_ACQUISITION') {
                this.$AllotmentBasic.init(projectBaseDTO);
            }
        }
    };

    render(){
        const detailMsg = this.props.detailMsg || {};
        const parWorkflowData = this.props.parWorkflowData || {};
        const countMsg = this.props.countMsg || {};
        let projectBaseDTO = detailMsg.projectBaseDTO;
        return(
            <div>
                {
                    // 委托贷款、明股实债
                    (detailMsg.typeDetail=='LSG_DEBT_WTDK'||detailMsg.typeDetail=='LSG_DEBT_MGSZ'||detailMsg.typeDetail=='LSG_DEBT_XTDK'||detailMsg.typeDetail=='LSG_DEBT_GDJK'||detailMsg.typeDetail=='LSG_OTHER')?<ProjectLgsWtdk details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    // 可交债
                    detailMsg.typeDetail=='LSG_EB'?<ProjectLgsKjz details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    // 可转债
                    detailMsg.typeDetail=='LSG_CB'?<ProjectLgsKzz details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    // 非上市股权直投
                    detailMsg.typeDetail=='GQ_DIRECT'?<ProjectGqFss details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    // 二级市场定增
                    detailMsg.typeDetail=='GQ_STOCK_INCREASE'?<ProjectGqEjdt details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    // 二级市场股票交易
                    detailMsg.typeDetail=='ZQ_STOCK_TRANS'?<ProjectZqEjtz details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    // 证券投资基金
                    detailMsg.typeDetail=='JJ_FUND'?<ProjectjjZqtz details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    //不良资产
                    projectBaseDTO &&
                    (projectBaseDTO.type === 'ALLOTMENT' && this.getAllotmentDisposal(projectBaseDTO.operationType) ?
                        <AllotmentDisposalDetail onRef={ref => this.$AllotmentDisposalDetail = ref} details={detailMsg} listType="verifyType" parWorkflowData={parWorkflowData} /> :
                        <AllotmentBasic onRef={ref => this.$AllotmentBasic = ref} details={detailMsg} listType="verifyType" parWorkflowData={parWorkflowData} />)
                }
                {
                    detailMsg.supplementList&&detailMsg.supplementList.length>0?<>
                        <p className="fullScreenTitle" style={{marginTop:'20px'}}>补充信息</p>
                        <table className="longTable" style={{marginTop:'20px',width:'100%'}}>
                            <tbody>
                                <tr style={{color:'#5B5B5B!important',fontSize:'16px!important',fontWeight:'500!important'}}>
                                    <td style={{background:'#FAF9F8',width:'220px'}}>补充日期</td>
                                    <td style={{background:'#FAF9F8',width:'220px'}}>补充人</td>
                                    <td style={{background:'#FAF9F8'}}>补充说明</td>
                                    <td style={{background:'#FAF9F8'}}>补充附件</td>
                                </tr>
                                {
                                    (detailMsg.supplementList || []).map(element=>
                                        <tr>
                                            <td style={{width:'220px'}}>{dateTime(element.updateTime)}</td>
                                            <td style={{width:'220px'}}>{element.operatorName}</td>
                                            <td style={{width:'220px'}}>{element.remark}</td>
                                            <td style={{width:'220px'}}>
                                                {
                                                    (element.supplementReport?element.supplementReport.split(','):[]).map(item=>
                                                    <p>
                                                        <Button type="link" target="blank" href={item}>{filterQueryString(item)}</Button>
                                                    </p>)
                                                }
                                            </td>
                                        </tr>
                                    )
                                }
                            </tbody>
                        </table>
                    </>:null
                }
                {
                    // 表决汇总、主任委员复核
                    (parWorkflowData.businessCode=='SUMMARY_APPROVAL'||parWorkflowData.businessCode=='CHAIRMAN_SUGGESTION_APPROVAL'||parWorkflowData.businessCode=='SECRETARY_APPROVAL'||parWorkflowData.businessCode=='DIRECTOR_REVIEW_GROUP_UP_APPROVAL'||parWorkflowData.businessCode=='CHAIRMAN_REVIEW_GROUP_UP_APPROVAL')?<>
                        <p className="fullScreenTitle" style={{marginTop:'20px'}}>评审意见统计</p>
                        <table className="longTable" style={{marginTop:'20px',width:'100%'}}>
                            <tbody>
                                <tr style={{color:'#5B5B5B!important',fontSize:'16px!important',fontWeight:'500!important'}}>
                                    <td style={{background:'#FAF9F8',width:'220px'}}>评委会委员姓名</td>
                                    <td style={{background:'#FAF9F8',width:'220px'}}>表决意见</td>
                                    <td style={{background:'#FAF9F8'}}>理由或说明</td>
                                </tr>
                                {
                                    (countMsg.reviewOperatorList || []).map(element=>
                                        <tr>
                                            <td style={{width:'220px'}}>{element.operatorName}</td>
                                            <td style={{width:'220px'}}>{element.operationTypeStr}</td>
                                            <td>{element.remark}</td>
                                        </tr>
                                        )
                                }
                            </tbody>
                        </table>
                        <table className="longTable">
                            <tbody>
                                <tr style={{color:'#5B5B5B!important',fontSize:'16px!important',fontWeight:'500!important'}}>
                                    <td style={{background:'#FAF9F8',width:'220px'}}>表决结果</td>
                                </tr>
                                <tr>
                                    <td style={{width:'220px'}}>{countMsg.voteResult}</td>
                                </tr>
                            </tbody>
                        </table>
                    </>:null
                }
            </div>
        )
    }
}
