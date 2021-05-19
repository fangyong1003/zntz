import React, {Component} from 'react'
import { Space, Image } from 'antd';
import { filterQueryString } from '@public/'
import '@assets/css/public.scss'
export default class repayDetail extends Component {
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
    checkActualLegal = detailMsg => {
        if(detailMsg.projectDebtDetailApply){
            if(detailMsg.projectDebtDetailApply.legalCustomer&&detailMsg.projectDebtDetailApply.actualCustomer){
                if(detailMsg.projectDebtDetailApply.legalCustomer.customerNo==detailMsg.projectDebtDetailApply.actualCustomer.customerNo){
                    return true
                }else{
                    return false
                }
            }
        }
    }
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
                            <td>{this.formatterType(detailMsg.type)}</td>
                        </tr>
                        <tr>
                            <td>融资方名称</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.customerName:null}</td>
                            <td>融资方证件号</td>
                            <td>{detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.customer?detailMsg.projectDebtDetailApply.customer.certNumber:null}</td>
                        </tr>
                        {
                           detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.legalCustomer?
                            <>
                                <tr>
                                    <td>法人名称</td>
                                    <td>{detailMsg.projectDebtDetailApply?(detailMsg.projectDebtDetailApply.legalCustomer?detailMsg.projectDebtDetailApply.legalCustomer.name:null):null}</td>
                                    <td>法人证件号</td>
                                    <td>{detailMsg.projectDebtDetailApply?(detailMsg.projectDebtDetailApply.legalCustomer?detailMsg.projectDebtDetailApply.legalCustomer.certNumber:null):null}</td>
                                </tr>
                                <tr>
                                    <td>法人是否实控人</td>
                                    <td colSpan="3">{this.checkActualLegal(detailMsg)?'是':'否'}</td>
                                </tr>
                                {
                                    this.checkActualLegal(detailMsg)?null:
                                    <tr>
                                        <td>实控人名称</td>
                                        <td>{detailMsg.projectDebtDetailApply?(detailMsg.projectDebtDetailApply.actualCustomer?detailMsg.projectDebtDetailApply.actualCustomer.name:null):null}</td>
                                        <td>实控人证件号</td>
                                        <td>{detailMsg.projectDebtDetailApply?(detailMsg.projectDebtDetailApply.actualCustomer?detailMsg.projectDebtDetailApply.actualCustomer.certNumber:null):null}</td>
                                    </tr>
                                }
                            </>:null
                        }
                        <tr>
                            <td>融资金额</td>
                            <td>{detailMsg.amount}元</td>
                            <td>融资期限</td>
                            <td>{detailMsg.termNum}{detailMsg.termUnit=='MONTH'?'月':null}</td>
                        </tr>
                        <tr>
                            <td>融资方式</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.financingTypeStr:null}</td>
                            <td>还款方式</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.repaymentMethodStr:null}</td>
                        </tr>
                        <tr>
                            <td>投资收益</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.yearRate:null}%</td>
                            <td>管理费率</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.managementYearRate:null}%</td>
                        </tr>
                        <tr>
                            <td>管理费用</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.managementAmount:null}元/月</td>
                            <td>融资用途</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.financingPurpose:null}</td>
                        </tr>
                        <tr>
                            <td>还款来源</td>
                            <td colSpan="3">{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.repaymentSource:null}</td>
                        </tr>
                        <tr>
                            <td>风控措施</td>
                            <td colSpan="3">{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.riskControlMethod:null}</td>
                        </tr>
                        <tr>
                            {
                                detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.legalCustomer?<>
                                <td>营业执照</td>
                                <td>
                                    <Space>
                                        {
                                            (detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.customer.certPath:'')?
                                            (detailMsg.projectDebtDetailApply.customer.certPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                        }
                                    </Space>
                                </td>
                                <td>法人身份证</td>
                                <td>
                                    <Space>
                                        {   ((detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.legalCustomer)?detailMsg.projectDebtDetailApply.legalCustomer.certPath:'')?
                                            (detailMsg.projectDebtDetailApply.legalCustomer.certPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                        }
                                    </Space>
                                </td>
                                </>:<>
                                <td>营业执照</td>
                                <td colSpan="3">
                                    <Space>
                                        {
                                            (detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.customer.certPath:'')?
                                            (detailMsg.projectDebtDetailApply.customer.certPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                        }
                                    </Space>
                                </td>
                                </>
                            }
                        </tr>
                        <tr>
                            {
                                
                                detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.legalCustomer&&!this.checkActualLegal(detailMsg)?<>
                                    <td>实控人身份证</td>
                                    <td>
                                        <Space>
                                            {
                                            ((detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.actualCustomer)?detailMsg.projectDebtDetailApply.actualCustomer.certPath:'')?
                                                (detailMsg.projectDebtDetailApply.actualCustomer.certPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                            }
                                        </Space>
                                    </td>
                                    <td>尽调报告</td>
                                    <td>
                                        <Space>
                                            {
                                                detailMsg.dueDiligenceReport?
                                                (detailMsg.dueDiligenceReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
                                            }
                                        </Space>
                                    </td>
                                </>:<>
                                    <td>尽调报告</td>
                                    <td colSpan="3">
                                        <Space>
                                            {
                                                detailMsg.dueDiligenceReport?
                                                (detailMsg.dueDiligenceReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
                                            }
                                        </Space>
                                    </td>
                                </>
                            }
                        </tr>
                        <tr>
                            <td>项目材料</td>
                            <td colSpan="3">
                                <Space>
                                    {
                                        detailMsg.projectMaterialReport?
                                        (detailMsg.projectMaterialReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
                                    }
                                </Space>
                            </td>
                        </tr>
                        <tr>
                            <td>特殊事项</td>
                            <td colSpan="3">{detailMsg.specialRemark}</td>
                        </tr>
                        <tr>
                            <td>申请说明</td>
                            <td colSpan="3">{detailMsg.processRemark}</td>
                        </tr>
                        {
                            detailMsg.approvalGroupReport?
                            <tr>
                                <td>项目审批表（签字版）：</td>
                                <td colSpan="3">
                                    {
                                        
                                        (detailMsg.approvalGroupReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>)
                                    }
                                </td>
                            </tr>:null
                        }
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
                            <td>{detailMsg.termNum}{detailMsg.termUnit=='MONTH'?'月':null}</td>
                            <td>尽调报告</td>
                            <td>
                                {
                                    detailMsg.dueDiligenceReport?
                                    (detailMsg.dueDiligenceReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null

                                }
                            </td>
                        </tr>
                        <tr>
                            <td>项目资料</td>
                            <td colSpan="3">
                                {
                                    detailMsg.projectMaterialReport?
                                    (detailMsg.projectMaterialReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
                                }
                            </td>
                        </tr>
                        <tr>
                            <td>特殊事项</td>
                            <td colSpan="3">{detailMsg.specialRemark}</td>
                        </tr>
                        <tr>
                            <td>申请说明</td>
                            <td colSpan="3">{detailMsg.processRemark}</td>
                        </tr>
                        {
                            detailMsg.approvalGroupReport?
                            <tr>
                                <td>项目审批表（签字版）：</td>
                                <td colSpan="3">
                                    {
                                        
                                        (detailMsg.approvalGroupReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>)
                                    }
                                </td>
                            </tr>:null
                        }
                    </tbody>
                </table>
                }

            </div>
        )
    }
}