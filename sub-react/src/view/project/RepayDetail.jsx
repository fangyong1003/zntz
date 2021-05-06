import React, {Component} from 'react'
import '@assets/css/public.scss'
export default class repayDetail extends Component {
    render(){
        const detailMsg = this.props.detailMsg || {};
        return(
            <table className="commonTable">
                <tbody>
                    <tr>
                        <td>项目名称</td>
                        <td>{detailMsg.projectName}</td>
                        <td>还款日期</td>
                        <td>{detailMsg.payTime}</td>
                    </tr>
                    <tr>
                        <td>还款本金</td>
                        <td>{detailMsg.principal}元</td>
                        <td>还款利息</td>
                        <td>{detailMsg.interest}元</td>
                    </tr>
                    <tr>
                        <td>罚息</td>
                        <td>{detailMsg.penaltyAmount}元</td>
                        <td>还款总额</td>
                        <td>{Number(detailMsg.principal||0)+Number(detailMsg.interest||0)+Number(detailMsg.penaltyAmount||0)}元</td>
                    </tr>
                    <tr>
                        <td>申请说明</td>
                        <td colSpan="3">{detailMsg.processRemark}</td>
                    </tr>
                </tbody>
            </table>
        )
    }
}