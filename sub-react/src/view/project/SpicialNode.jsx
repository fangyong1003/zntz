import React, {Component} from 'react'
import '@assets/css/public.scss'
import { filterQueryString } from '@public/'
export default class spicialNode extends Component {
    render(){
        const detailMsg = this.props.detailMsg||{};
        return(
            <>
                {/* 存在问题待修正 */}
                {
                    this.props.listType=='verifyType'&&this.props.workflowData.businessCode==undefined?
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
                    this.props.listType=='verifyType'&&this.props.workflowData.businessCode==undefined?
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
                    this.props.listType=='verifyType'&&this.props.workflowData.businessCode==undefined?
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