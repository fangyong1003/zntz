import React, {Component} from 'react'
import { Space, Image } from 'antd';
import '@assets/css/public.scss'
import { filterQueryString } from '@public/'
export default class ProjectLgsWtdk extends Component {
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
        const detailMsg = this.props.detailMsg;
        return(
            <table className="commonTable" style={{marginTop:'20px'}}>
                <tbody>
                    <tr>
                        <td>项目名称</td>
                        <td></td>
                        <td>金融业务分类</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>二级细分分类</td>
                        <td></td>
                        <td>融资人名称</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>融资人证件号</td>
                        <td></td>
                        <td></td>
                        <td></td>
                    </tr>
                    {
                        detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.legalCustomer?
                        <>
                            <tr>
                                <td>法人名称</td>
                                <td></td>
                                <td>法人证件号</td>
                                <td></td>
                            </tr>
                            <tr>
                                <td>法人是否实控人</td>
                                <td colSpan="3">{this.checkActualLegal(detailMsg)?'是':'否'}</td>
                            </tr>
                            {
                                this.checkActualLegal(detailMsg)?null:
                                <tr>
                                    <td>实控人名称</td>
                                    <td></td>
                                    <td>实控人证件号</td>
                                    <td></td>
                                </tr>
                            }
                        </>:null
                    }
                    <tr>
                        <td>投资金额</td>
                        <td>元</td>
                        <td>融资期限</td>
                        <td>{detailMsg.termNum}{detailMsg.termUnit=='MONTH'?'月':null}</td>
                    </tr>
                    <tr>
                        <td>还款方式</td>
                        <td></td>
                        <td>年利率</td>
                        <td>%</td>
                    </tr>
                    <tr>
                        <td>年计息天数</td>
                        <td></td>
                        <td>管理费用</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>资金用途</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>还款来源</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>增信措施</td>
                        <td colSpan="3"></td>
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
                                            (detailMsg.dueDiligenceReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">尽调报告</a>):null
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
                        <td>项目资料</td>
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
                    <tr>
                        <td>项目资料</td>
                        <td colSpan="3"></td>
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
                    <tr>
                        <td>其他附件</td>
                        <td colSpan="3">{detailMsg.processRemark}</td>
                    </tr>
                    <tr>
                        <td>审查报告</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>会议纪要</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>是否上报控股</td>
                        <td colSpan="3"></td>
                    </tr>
                </tbody>
            </table>
        )
    }
}