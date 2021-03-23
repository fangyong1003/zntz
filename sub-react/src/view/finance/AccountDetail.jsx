import React, {Component} from 'react'
import '@assets/css/public.scss'
export default class AccountDetail extends Component {
    render(){
        const rowData = this.props.rowData;
        return(
            <table className="commonTable">
                <tbody>
                    <tr>
                        <td>账户类型</td>
                        <td>{rowData.typeName}</td>
                        <td>客户</td>
                        <td>{rowData.customerName}</td>
                    </tr>
                    <tr>
                        <td>户名</td>
                        <td>{rowData.bankAccountName}</td>
                        {
                            rowData.type!='SA'?<>
                                <td>银行账号</td>
                            </>:<td>资金账号</td>
                        }
                        <td>{rowData.bankAccountNo}</td>
                    </tr>
                    {
                        rowData.type!='SA'?<>
                            <tr>
                                <td>开户行名称</td>
                                <td>{rowData.bankNameAlias}</td>
                                <td>开户行行号</td>
                                <td>{rowData.bankNo}</td>
                            </tr>
                            <tr>
                                <td>银企支付</td>
                                <td colSpan={3}>{rowData.directName}</td>
                            </tr>
                        </>:<>
                            <tr>
                                <td>券商名称</td>
                                <td colSpan={3}>{rowData.bankName}</td>
                            </tr>
                        </>
                    }
           
                    {
                        this.props.type==1?
                        <tr>
                            <td>申请说明</td>
                            <td colSpan={3}>{rowData.applyRemark}</td>
                        </tr>:null
                    }
                </tbody>
            </table>
        )
    }
}