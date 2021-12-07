import React, {Component} from 'react'
import { Space } from 'antd';
import '@assets/css/public.scss'
import { filterQueryString } from '@public/'
export default class ProjectGqFss extends Component {
    render(){
        const propsDetail = this.props.details||{};
        return(
            <table className="commonTable" style={{marginTop:'20px'}}>
                <tbody>
                    <tr>
                        <td>项目名称</td>
                        <td>{propsDetail.name}</td>
                        <td>金融业务分类</td>
                        <td>{propsDetail.typeStr}</td>
                    </tr>
                    <tr>
                        <td>二级细分分类</td>
                        <td>{propsDetail.typeDetailStr}</td>
                        <td>申报类型</td>
                        <td>{propsDetail.typeDetailStr}</td>
                    </tr>
                    <tr>
                        <td>融资人名称</td>
                        <td>{propsDetail.financingCustomerName}</td>
                        <td>融资方证件号</td>
                        <td>{propsDetail.financingCustomerIdNo}</td>
                    </tr>
                    {
                        propsDetail.legalCustomerNo?
                        <>
                            <tr>
                                <td>法人名称</td>
                                <td>{propsDetail.legalCustomerName}</td>
                                <td>法人证件号</td>
                                <td>{propsDetail.legalCustomerIdNo}</td>
                            </tr>
                            <tr>
                                <td>法人是否实控人</td>
                                <td colSpan="3">{propsDetail.legalControlTag==1?'是':'否'}</td>
                            </tr>
                            {
                                propsDetail.legalControlTag==1?null:
                                <tr>
                                    <td>实控人名称</td>
                                    <td>{propsDetail.controlCustomerName}</td>
                                    <td>实控人证件号</td>
                                    <td>{propsDetail.controlCustomerIdNo}</td>
                                </tr>
                            }
                        </>:null
                    }
                    <tr>
                        <td>投资轮次</td>
                        <td colSpan="3">{propsDetail.investRoundsStr}</td>
                    </tr>
                    <tr>
                        <td>投资金额</td>
                        <td>{propsDetail.amount}元</td>
                        <td>投资股数</td>
                        <td>{propsDetail.investStockNum}股</td>
                    </tr>
                    <tr>
                        <td>投后股权占比</td>
                        <td>{propsDetail.stockProportion}%</td>
                        <td>退出方式</td>
                        <td>{propsDetail.exitMethodStr}</td>
                    </tr>
                    <tr>
                        <td>交易结构条款</td>
                        <td colSpan="3">{propsDetail.transactionStructureClause}</td>
                    </tr>
                    <tr>
                        <td>先决条件条款</td>
                        <td colSpan="3">{propsDetail.conditionsPrecedentClause}</td>
                    </tr>
                    <tr>
                        <td>承诺与保证条款</td>
                        <td colSpan="3">{propsDetail.covenantsWarrantiesClause}</td>
                    </tr>
                    <tr>
                        <td>公司治理条款</td>
                        <td colSpan="3">{propsDetail.corporateGovernanceClause}</td>
                    </tr>
                    <tr>
                        <td>反稀释条款</td>
                        <td colSpan="3">{propsDetail.antiDilutionClause}</td>
                    </tr>
                    <tr>
                        <td>估值调整条款</td>
                        <td colSpan="3">{propsDetail.valuationAdjustmentClause}</td>
                    </tr>
                    <tr>
                        <td>出售权条款</td>
                        <td colSpan="3">{propsDetail.saleClause}</td>
                    </tr>
                    <tr>
                        <td>清算优先权条款</td>
                        <td colSpan="3">{propsDetail.liquidationPreferenceClause}</td>
                    </tr>
                    <tr>
                        <td>其他条款</td>
                        <td colSpan="3">{propsDetail.otherClause}</td>
                    </tr>
                    <tr>
                        <td>特殊事项</td>
                        <td colSpan="3">{propsDetail.specialRemark}</td>
                    </tr>
                    <tr>
                        <td>申请说明</td>
                        <td colSpan="3">{propsDetail.processRemark}</td>
                    </tr>
                    <tr>
                        {/* 相关证件显示有问题，需后期调整 */}
                        {
                            propsDetail&&propsDetail.legalCustomer?<>
                            <td>营业执照</td>
                            <td>
                                <Space>
                                    {
                                        (propsDetail.customer?propsDetail.customer.certPath:'')?
                                        (propsDetail.customer.certPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                    }
                                </Space>
                            </td>
                            <td>法人身份证</td>
                            <td>
                                <Space>
                                    {   (propsDetail.legalCustomer?propsDetail.legalCustomer.certPath:'')?
                                        (propsDetail.legalCustomer.certPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                    }
                                </Space>
                            </td>
                            </>:<>
                            <td>营业执照</td>
                            <td colSpan="3">
                                <Space>
                                    {
                                        (propsDetail.customer?propsDetail.customer.certPath:'')?
                                        (propsDetail.customer.certPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                    }
                                </Space>
                            </td>
                            </>
                        }
                    </tr>
                    <tr>
                        {
                            
                            propsDetail.legalCustomer&&!this.checkActualLegal(propsDetail)?<>
                                <td>实控人身份证</td>
                                <td>
                                    <Space>
                                        {
                                        (propsDetail.actualCustomer?propsDetail.actualCustomer.certPath:'')?
                                            (propsDetail.actualCustomer.certPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                        }
                                    </Space>
                                </td>
                                <td>尽调报告</td>
                                <td>
                                    <Space>
                                        {
                                            propsDetail.dueDiligenceReport?
                                            (propsDetail.dueDiligenceReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">尽调报告</a>):null
                                        }
                                    </Space>
                                </td>
                            </>:<>
                                <td>尽调报告</td>
                                <td colSpan="3">
                                    <Space>
                                        {
                                            propsDetail.dueDiligenceReport?
                                            (propsDetail.dueDiligenceReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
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
                                    propsDetail.projectMaterialReport?
                                    (propsDetail.projectMaterialReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
                                }
                            </Space>
                        </td>
                    </tr>
                    {
                        propsDetail.approvalGroupReport?
                        <tr>
                            <td>项目审批表（签字版）：</td>
                            <td colSpan="3">
                                {
                                    
                                    (propsDetail.approvalGroupReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>)
                                }
                            </td>
                        </tr>:null
                    }
                    <tr>
                        <td>其他附件</td>
                        <td colSpan="3">
                            <Space>
                                {
                                    propsDetail.otherReport?
                                    (propsDetail.otherReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
                                }
                            </Space>
                        </td>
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