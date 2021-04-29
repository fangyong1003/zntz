import React, {Component} from 'react'
import '@assets/css/public.scss'
export default class FinishDetail extends Component {
    render(){
        const detailMsg = this.props.detailMsg || {};
        return(
            <table className="commonTable">
                <tbody>
                    <tr>
                        <td>项目名称</td>
                        <td>{detailMsg.projectName}</td>
                        <td>结束日期</td>
                        <td>{detailMsg.overTime}</td>
                    </tr>
                    <tr>
                        <td>申请说明</td>
                        <td colSpan={3}>{detailMsg.processRemark}</td>
                    </tr>
                </tbody>
            </table>
        )
    }
}