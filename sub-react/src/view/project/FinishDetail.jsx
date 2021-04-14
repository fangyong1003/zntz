import React, {Component} from 'react'
import '@assets/css/public.scss'
export default class FinishDetail extends Component {
    render(){
        const rowData = this.props.rowData || {};
        return(
            <table className="commonTable">
                <tbody>
                    <tr>
                        <td>项目名称</td>
                        <td></td>
                        <td>结束日期</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>申请说明</td>
                        <td colSpan="3"></td>
                    </tr>
                </tbody>
            </table>
        )
    }
}