import React, {Component} from 'react'
import '@assets/css/public.scss'
export default class spicialNode extends Component {
    render(){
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
                        <td colSpan="3"></td>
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
                        <td colSpan="3"></td>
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
                        <td colSpan="3"></td>
                    </tr>:null
                }
            </>
        )
    }
}