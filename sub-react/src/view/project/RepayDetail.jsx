import React, {Component} from 'react'
import '@assets/css/public.scss'
export default class repayDetail extends Component {
    render(){
        const rowData = this.props.rowData || {};
        return(
            <table className="commonTable">
                <tbody>
                    <tr>
                        <td>项目名称</td>
                        <td></td>
                        <td>还款日期</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>还款本金</td>
                        <td></td>
                        <td>还款利息</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>罚息</td>
                        <td></td>
                        <td>还款总额</td>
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