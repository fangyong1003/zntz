import React, {Component} from 'react'
import '@assets/css/public.scss'
import { filterQueryString } from '@public/'
export default class spicialNode extends Component {
    render(){
        const detailMsg = this.props.detailMsg;
        const countMsg = this.props.countMsg;
        return(
            <>
                {/* 存在问题待修正 */}
                {
                    this.props.listType=='verifyType'&&(this.props.workflowData.businessCode=='DIRECTOR_REVIEW_REPORT_APPROVAL'||
                    this.props.workflowData.businessCode=='CHAIRMAN_REVIEW_APPROVAL'||
                    this.props.workflowData.businessCode=='UPLOAD_MEETING_REPORT_APPROVAL'||
                    this.props.workflowData.businessCode=='SECRETARY_APPROVAL'||
                    this.props.workflowData.businessCode=='SECRETARY_APPROVAL')?
                    <tr>
                        <td>审查报告</td>
                        <td colSpan="3">
                            {
                                (detailMsg.reviewReport.split(',')||[]).map(element=><p><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></p>)
                            }
                        </td>
                    </tr>:null
                }
                {
                    this.props.listType=='verifyType'&&(this.props.workflowData.businessCode=='SECRETARY_APPROVAL'||
                    this.props.workflowData.businessCode=='CHAIRMAN_REVIEW_APPROVAL'||
                    this.props.workflowData.businessCode=='UPLOAD_MEETING_REPORT_APPROVAL'||
                    this.props.workflowData.businessCode=='SECRETARY_APPROVAL'||
                    this.props.workflowData.businessCode=='SECRETARY_APPROVAL')?
                    <tr>
                        <td>会议纪要</td>
                        <td colSpan="3">
                            {
                                (detailMsg.meetingReport.split(',')||[]).map(element=><p><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></p>)
                            }
                        </td>
                    </tr>:null
                }
                {
                    this.props.listType=='verifyType'&&(this.props.workflowData.businessCode=='DIRECTOR_REVIEW_REPORT_APPROVAL'||
                    this.props.workflowData.businessCode=='CHAIRMAN_REVIEW_APPROVAL'||
                    this.props.workflowData.businessCode=='UPLOAD_MEETING_REPORT_APPROVAL'||
                    this.props.workflowData.businessCode=='SECRETARY_APPROVAL'||
                    this.props.workflowData.businessCode=='SECRETARY_APPROVAL')?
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
                {
                    this.props.listType=='verifyType'?
                    <>
                        <p className="fullScreenTitle" style={{marginTop:'20px'}}>评审意见统计</p>
                        <table className="longTable" style={{marginTop:'20px'}}>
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
                        <table className="longTable" style={{marginTop:'20px'}}>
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
            </>
        )
    }
}