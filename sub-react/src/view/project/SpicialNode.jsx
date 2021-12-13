import React, {Component} from 'react'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import '@assets/css/public.scss'
import { filterQueryString } from '@public/'
export default class SpicialNode extends Component {
    render(){
        const detailMsg = this.props.detailMsg||{};
        const isHaveReportAuth = authNameStr => {
            const authStorageStr = JSON.stringify(window.localStorage.getItem('mockroute')||'');
            let isAuth = authStorageStr?authStorageStr.includes(authNameStr):false;
            return isAuth;
        }
        return(
            <>
                {
                    this.props.listType=='verifyType'&&isHaveReportAuth('审查报告')&&
                    (this.props.workflowData.businessCode=='DIRECTOR_REVIEW_REPORT_APPROVAL'||//风控总复核审查报告
                    this.props.workflowData.businessCode=='CHAIRMAN_REVIEW_APPROVAL'||//主任委员复核审查报告
                    this.props.workflowData.businessCode=='UPLOAD_MEETING_REPORT_APPROVAL'||//秘书上传会议纪要
                    this.props.workflowData.businessCode=='SUMMARY_APPROVAL'||//表决汇总
                    this.props.workflowData.businessCode=='CHAIRMAN_SUGGESTION_APPROVAL'||//主任委员意见
                    this.props.workflowData.businessCode=='SECRETARY_APPROVAL'||//秘书是否上报控股
                    this.props.workflowData.businessCode=='DIRECTOR_REVIEW_GROUP_UP_APPROVAL'||//风控总复核上报控股
                    this.props.workflowData.businessCode=='CHAIRMAN_REVIEW_GROUP_UP_APPROVAL'||//董事长审批上报控股
                    this.props.workflowData.businessCode=='DIRECTOR_REVIEW_NOT_GROUP_UP_APPROVAL'||//风控总复核非上报控股
                    this.props.workflowData.businessCode=='CHAIRMAN_REVIEW_NOT_GROUP_UP_APPROVAL'||//董事长审批非上报控股
                    this.props.workflowData.businessCode=='UPLOAD_GROUP_REPORT_APPROVAL'||//上传控股审批单
                    this.props.workflowData.businessCode=='GENERATE_GROUP_REPORT_APPROVAL'||//生成控股审批单
                    this.props.workflowData.businessCode=='DIRECTOR_REVIEW_GROUP_REPORT_APPROVAL'||//风控总监复核控股审批单
                    this.props.workflowData.businessCode=='CHAIRMAN_REVIEW_GROUP_REPORT_APPROVAL'||//董事长复核控股审批单
                    this.props.workflowData.businessCode=='DIRECTOR_ENDORSEMENT_APPROVAL'||//风控总监审批批单
                    this.props.workflowData.businessCode=='CHAIRMAN_ENDORSEMENT_APPROVAL'//董事长审批批单
                    )?
                    <tr>
                        <td>审查报告</td>
                        <td colSpan="3">
                            {
                                (detailMsg.reviewReport?detailMsg.reviewReport.split(','):[]).map(element=><p><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></p>)
                            }
                        </td>
                    </tr>:null
                }
                {
                    this.props.listType=='verifyType'&&
                    (this.props.workflowData.businessCode=='SUMMARY_APPROVAL'||//表决汇总
                    this.props.workflowData.businessCode=='CHAIRMAN_SUGGESTION_APPROVAL'||//主任委员意见
                    this.props.workflowData.businessCode=='SECRETARY_APPROVAL'||//秘书是否上报控股
                    this.props.workflowData.businessCode=='DIRECTOR_REVIEW_GROUP_UP_APPROVAL'||//风控总复核上报控股
                    this.props.workflowData.businessCode=='CHAIRMAN_REVIEW_GROUP_UP_APPROVAL'||//董事长审批上报控股
                    this.props.workflowData.businessCode=='DIRECTOR_REVIEW_NOT_GROUP_UP_APPROVAL'||//风控总复核非上报控股
                    this.props.workflowData.businessCode=='CHAIRMAN_REVIEW_NOT_GROUP_UP_APPROVAL'||//董事长审批非上报控股
                    this.props.workflowData.businessCode=='UPLOAD_GROUP_REPORT_APPROVAL'||//上传控股审批单
                    this.props.workflowData.businessCode=='GENERATE_GROUP_REPORT_APPROVAL'||//生成控股审批单
                    this.props.workflowData.businessCode=='DIRECTOR_REVIEW_GROUP_REPORT_APPROVAL'||//风控总监复核控股审批单
                    this.props.workflowData.businessCode=='CHAIRMAN_REVIEW_GROUP_REPORT_APPROVAL'||//董事长复核控股审批单
                    this.props.workflowData.businessCode=='DIRECTOR_ENDORSEMENT_APPROVAL'||//风控总监审批批单
                    this.props.workflowData.businessCode=='CHAIRMAN_ENDORSEMENT_APPROVAL'//董事长审批批单
                    )?
                    <tr>
                        <td>会议纪要</td>
                        <td colSpan="3">
                            {
                                (detailMsg.meetingReport?detailMsg.meetingReport.split(','):[]).map(element=><p><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></p>)
                            }
                        </td>
                    </tr>:null
                }
                {
                    this.props.listType=='verifyType'&&
                    (this.props.workflowData.businessCode=='DIRECTOR_REVIEW_GROUP_UP_APPROVAL'||//风控总复核上报控股
                    this.props.workflowData.businessCode=='CHAIRMAN_REVIEW_GROUP_UP_APPROVAL'||//董事长审批上报控股
                    this.props.workflowData.businessCode=='UPLOAD_GROUP_REPORT_APPROVAL'||//上传控股审批单
                    this.props.workflowData.businessCode=='GENERATE_GROUP_REPORT_APPROVAL'||//生成控股审批单
                    this.props.workflowData.businessCode=='DIRECTOR_REVIEW_GROUP_REPORT_APPROVAL'||//风控总监复核控股审批单
                    this.props.workflowData.businessCode=='CHAIRMAN_REVIEW_GROUP_REPORT_APPROVAL'||//董事长复核控股审批单
                    this.props.workflowData.businessCode=='DIRECTOR_ENDORSEMENT_APPROVAL'||//风控总监审批批单
                    this.props.workflowData.businessCode=='CHAIRMAN_ENDORSEMENT_APPROVAL'//董事长审批批单
                    )?
                    <tr>
                        <td>是否上报控股</td>
                        <td colSpan="3">
                            {
                                detailMsg.projectPermissionRange=='TZ_RANGE'?'董事长权限范围内，无须后续流转':''
                            }
                            {
                                detailMsg.projectPermissionRange=='JT_RANGE'?'控股集团前置审批后报股东会审议':''
                            }
                        </td>
                    </tr>:null
                }
            </>
        )
    }
}