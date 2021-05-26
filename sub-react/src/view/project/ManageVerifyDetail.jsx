import React, {Component} from 'react'
import { Row, Col, Form } from 'antd';
import '@assets/css/public.scss'
import '@assets/css/projectApply.scss'
export default class ManageVerifyDetail extends Component {
    formatterType = str =>{
        switch(str){
            case 'EQUITY_KZZ':
                return '权益类-可转债'
            case 'EQUITY_KJZ':
                return '权益类-可交债'
            case 'EQUITY_GP':
                return '权益类-股票'
            case 'DEBT_HOUSE':
                return '债项类-房产类'
            case 'DEBT_NOT_HOUSE':
                return '债项类-非房产类'
            default:
                return ''
        }
    }
    render(){
        const detailMsg = this.props.detailMsg || {};
        const countMsg = this.props.countMsg || {};
        return(
            <>
                {
                    detailMsg.type=='DEBT_HOUSE'||detailMsg.type=='DEBT_NOT_HOUSE'?
                        // 房产类 
                        <table className="commonTable">
                        <tbody>
                            <tr>
                                <td>项目名称</td>
                                <td>{detailMsg.name}</td>
                                <td>业务类型</td>
                                <td>{this.formatterType(detailMsg.type)}</td>
                            </tr>
                            <tr>
                                <td>融资方名称</td>
                                <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.customerName:null}</td>
                                <td>融资金额</td>
                                <td>{detailMsg.amount}元</td>
                            </tr>
                            <tr>
                                <td>融资期限</td>
                                <td>{detailMsg.termNum}{detailMsg.termUnit=='MONTH'?'月':null}</td>
                                <td>融资方式</td>
                                <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.financingTypeStr:null}</td>
                            </tr>
                            <tr>
                                <td>年化收益率</td>
                                <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.yearRate:null}%</td>
                                <td>管理费率</td>
                                <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.managementYearRate:null}%</td>
                            </tr>
                            <tr>
                                <td>管理费率</td>
                                <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.managementYearRate:null}%</td>
                                <td>管理费用</td>
                                <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.managementAmount:null}元/月</td>
                            </tr>
                        </tbody>
                    </table>
                    :
                    // 权益类
                    <table className="commonTable" style={{marginTop:'20px'}}>
                        <tbody>
                            <tr>
                                <td>项目名称</td>
                                <td>{detailMsg.name}</td>
                                <td>业务类型</td>
                                <td>{this.formatterType(detailMsg.type)}</td>
                            </tr>
                            <tr>
                                <td>投资标的</td>
                                <td>{detailMsg.projectRemark}</td>
                                <td>投资金额</td>
                                <td>{detailMsg.amount}</td>
                            </tr>
                            <tr>
                                <td>投资周期</td>
                                <td colSpan={3}>{detailMsg.termNum}{detailMsg.termUnit=='MONTH'?'月':null}</td>
                            </tr>
                        </tbody>
                    </table>
                }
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
                            <td style={{background:'#FAF9F8',width:'220px'}}>是否上报控股</td>
                            <td>审批意见</td>
                        </tr>
                        <tr>
                            <td style={{width:'220px'}}>{countMsg.voteResult}</td>
                            <td style={{width:'220px'}}>{countMsg.projectPermissionRangeStr}</td>
                            <td>{countMsg.summaryRemark}</td>
                        </tr>
                    </tbody>
                </table>
            </>
        )
    }
}