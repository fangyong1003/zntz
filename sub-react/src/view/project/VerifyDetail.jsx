import React, {Component} from 'react'
import { Space, Image } from 'antd';
import '@assets/css/public.scss'
export default class repayDetail extends Component {
    render(){
        const detailMsg = this.props.detailMsg || {};
        return(
            <div>
            {
                detailMsg.type=='DEBT_HOUSE'||detailMsg.type=='DEBT_NOT_HOUSE'?
                    // 房产类 
                    <table className="commonTable">
                    <tbody>
                        <tr>
                            <td>项目名称</td>
                            <td>{detailMsg.name}</td>
                            <td>类型</td>
                            <td>{detailMsg.typeStr}</td>
                        </tr>
                        <tr>
                            <td>融资方名称</td>
                            <td>{detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.customerName:null}</td>
                            <td>融资方证件号</td>
                            <td>{detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.certNumber:null}</td>
                        </tr>
                        <tr>
                            <td>法人名称</td>
                            <td>{detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.legalCustomer.name:null}</td>
                            <td>法人证件号</td>
                            <td>{detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.legalCustomer.certNumber:null}</td>
                        </tr>
                        <tr>
                            <td>融资金额</td>
                            <td>{detailMsg.amount}</td>
                            <td>融资期限</td>
                            <td>{detailMsg.termNum}{detailMsg.termUnit=='MONTH'?'月':null}</td>
                        </tr>
                        <tr>
                            <td>融资方式</td>
                            <td>{detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.financingTypeStr:null}</td>
                            <td>还款方式</td>
                            <td>{detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.repaymentMethodStr:null}</td>
                        </tr>
                        <tr>
                            <td>投资收益</td>
                            <td>{detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.yearRate:null}%</td>
                            <td>融资用途</td>
                            <td>{detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.financingPurpose:null}</td>
                        </tr>
                        <tr>
                            <td>管理费率</td>
                            <td>{detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.managementYearRate:null}%</td>
                            <td>管理费用</td>
                            <td>{detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.managementAmountUnitStr:null}</td>
                        </tr>
                        <tr>
                            <td>还款来源</td>
                            <td colSpan="3">{detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.repaymentSource:null}</td>
                        </tr>
                        <tr>
                            <td>风控措施</td>
                            <td colSpan="3">{detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.financingPurpose:null}</td>
                        </tr>
                        <tr>
                            <td>营业执照</td>
                            <td>
                                <Space>
                                    {
                                        (detailMsg.projectDebtDetail?detailMsg.projectDebtDetail.licence:'')?
                                        (detailMsg.projectDebtDetail.licence.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                    }
                                </Space>
                            </td>
                            <td>法人身份证</td>
                            <td>
                                <Space>
                                    {   (detailMsg.projectDebtDetai?detailMsg.projectDebtDetail.legalCustomer.certPath:'')?
                                        (detailMsg.projectDebtDetail.legalCustomer.certPath||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                    }
                                </Space>
                            </td>
                        </tr>
                        <tr>
                            <td>实控人身份证</td>
                            <td>
                                <Space>
                                    {
                                    (detailMsg.projectDebtDetai?detailMsg.projectDebtDetail.actualCustomer.certPath:'')?
                                        (detailMsg.projectDebtDetail.actualCustomer.certPath||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                    }
                                </Space>
                            </td>
                            <td>尽调报告</td>
                            <td>
                                <Space>
                                    {
                                        detailMsg.projectMaterialReport?
                                        (detailMsg.projectMaterialReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">尽调报告</a>):null

                                    }
                                </Space>
                            </td>
                        </tr>
                        <tr>
                            <td>项目资料</td>
                            <td colSpan="3">
                                <Space>
                                    {
                                        detailMsg.projectMaterialReport?
                                        (detailMsg.projectMaterialReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">项目资料</a>):null
                                    }
                                </Space>
                            </td>
                        </tr>
                        <tr>
                            <td>申请说明</td>
                            <td colSpan="3">{detailMsg.processRemark}</td>
                        </tr>
                        <tr>
                            <td>补充信息</td>
                            <td colSpan="3">
                                <span className="goldLink">查看</span>
                            </td>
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
                            <td>{detailMsg.typeStr}</td>
                        </tr>
                        <tr>
                            <td>投资标的</td>
                            <td>{detailMsg.projectRemark}</td>
                            <td>投资金额</td>
                            <td>{detailMsg.amount}</td>
                        </tr>
                        <tr>
                            <td>投资周期</td>
                            <td>{detailMsg.termNum}{detailMsg.termUnit=='MONTH'?'月':null}</td>
                            <td>尽调报告</td>
                            <td>
                                {
                                    detailMsg.projectMaterialReport?
                                    (detailMsg.projectMaterialReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">尽调报告</a>):null

                                }
                            </td>
                        </tr>
                        <tr>
                            <td>项目资料</td>
                            <td colSpan="3">
                                {
                                    detailMsg.projectMaterialReport?
                                    (detailMsg.projectMaterialReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">项目资料</a>):null
                                }
                            </td>
                        </tr>
                        <tr>
                            <td>申请说明</td>
                            <td colSpan="3">{detailMsg.processRemark}</td>
                        </tr>
                    </tbody>
                </table>
                }

            </div>
        )
    }
}