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
                        <td>类型</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>融资方名称</td>
                        <td></td>
                        <td>融资方证件号</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>法人名称</td>
                        <td></td>
                        <td>法人证件号</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>融资金额</td>
                        <td></td>
                        <td>融资期限</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>融资方式</td>
                        <td></td>
                        <td>还款方式</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>投资收益</td>
                        <td></td>
                        <td>融资用途</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>管理费率</td>
                        <td></td>
                        <td>管理费用</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>还款来源</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>风控措施</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>营业执照</td>
                        <td></td>
                        <td>法人身份证</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>实控人身份证</td>
                        <td></td>
                        <td>尽调报告</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>项目资料</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>申请说明</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>补充信息</td>
                        <td colSpan="3">
                            <span className="goldLink">查看</span>
                        </td>
                    </tr>
                </tbody>
            </table>
        )
    }
}