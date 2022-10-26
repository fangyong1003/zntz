import React, {Component} from 'react'
import { Space } from 'antd';
import { filterQueryString,filterThousands } from '@public/'
import '@assets/css/public.scss'
import SpicialNode from '@view/project/SpicialNode.jsx'
export default class ProjectjjZqtz extends Component {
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
                        <td>基金管理人名称</td>
                        <td>{propsDetail.financingCustomerName}</td>
                    </tr>
                    <tr>
                        <td>基金管理人证件号</td>
                        <td>{propsDetail.financingCustomerIdNo}</td>
                        <td>法人/执行事务合伙人名称</td>
                        <td>{propsDetail.partnerCustomerName}</td>
                    </tr>
                    <tr>
                        <td>法人/执行事务合伙人证件号</td>
                        <td>{propsDetail.partnerCustomerIdNo}</td>
                        <td>基金名称</td>
                        <td>{propsDetail.fundName}</td>
                    </tr>
                    <tr>
                        <td>基金募集规模</td>
                        <td>{filterThousands(propsDetail.fundScale)}元</td>
                        <td>基金存续期</td>
                        <td>{propsDetail.fundTerm}年</td>
                    </tr>
                    <tr>
                        <td>基金出资方式</td>
                        <td>{propsDetail.contributionMethodStr}</td>
                        <td>基金管理方式</td>
                        <td>{propsDetail.managementMethodStr}</td>
                    </tr>
                    <tr>
                        <td>基金管理费率</td>
                        <td>{propsDetail.serviceRate}%</td>
                        <td>投资方式</td>
                        <td>{propsDetail.investMethodStr}</td>
                    </tr>
                    <tr>
                        <td>投资金额</td>
                        <td>{filterThousands(propsDetail.amount)}元</td>
                        <td>认购费率</td>
                        <td>{propsDetail.subscriptionRate}%</td>
                    </tr>
                    <tr>
                        <td>赎回费率</td>
                        <td>{propsDetail.redeemRate}%</td>
                        <td>托管费率</td>
                        <td>{propsDetail.trusteeshipRate}%</td>
                    </tr>
                    <tr>
                        <td>止损线</td>
                        <td>{propsDetail.stopRate}%</td>
                        <td></td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>基金投资范围</td>
                        <td colSpan="3">{propsDetail.investRange}</td>
                    </tr>
                    <tr>
                        <td>基金投资策略</td>
                        <td colSpan="3">{propsDetail.investStrategy}</td>
                    </tr>
                    <tr>
                        <td>基金投资限制</td>
                        <td colSpan="3">{propsDetail.investLimit}</td>
                    </tr>
                    <tr>
                        <td>基金收益分配</td>
                        <td colSpan="3">{propsDetail.incomeDistribution}</td>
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
                        <td>尽调报告</td>
                        <td colSpan="3">
                            <Space>
                                {
                                    propsDetail.dueDiligenceReport?
                                    (propsDetail.dueDiligenceReport.split(',')||[]).map(element=><div><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></div>):null
                                }
                            </Space>
                        </td>
                    </tr>
                    <tr>
                        <td>项目资料</td>
                        <td colSpan="3">
                            <Space>
                                {
                                    propsDetail.projectMaterialReport?
                                    (propsDetail.projectMaterialReport.split(',')||[]).map(element=><div><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></div>):null
                                }
                            </Space>
                        </td>
                    </tr>
                    {/* {
                        propsDetail.approvalGroupReport?
                        <tr>
                            <td>项目审批表（签字版）：</td>
                            <td colSpan="3">
                                {
                                    
                                    (propsDetail.approvalGroupReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>)
                                }
                            </td>
                        </tr>:null
                    } */}
                    <tr>
                        <td>其他附件</td>
                        <td colSpan="3">
                            <Space>
                                {
                                    propsDetail.otherReport?
                                    (propsDetail.otherReport.split(',')||[]).map(element=><div><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></div>):null
                                }
                            </Space>
                        </td>
                    </tr>
                    <SpicialNode listType={this.props.listType} workflowData={this.props.parWorkflowData} detailMsg={propsDetail}/>
                </tbody>
            </table>
        )
    }
}