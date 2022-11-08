import React, {Component} from 'react'
import { Space } from 'antd';
import '@assets/css/public.scss'
import { filterQueryString,filterThousands} from '@public/'
import SpicialNode from '@view/project/SpicialNode.jsx'
export default class ProjectLgsKjz extends Component {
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
                        <td>债券发行人名称</td>
                        <td>{propsDetail.financingCustomerName}</td>
                    </tr>
                    <tr>
                        <td>标的公司名称</td>
                        <td>{propsDetail.targetCustomerName}</td>
                        <td>标的股票简称</td>
                        <td>{propsDetail.stockName}</td>
                    </tr>
                    <tr>
                        <td>标的股票代码</td>
                        <td>{propsDetail.stockNo}</td>
                        <td>标的股票上市场所</td>
                        <td>{propsDetail.stockPlaceStr}</td>
                    </tr>
                    <tr>
                        <td>标的股票上市板块</td>
                        <td>{propsDetail.stockPlateStr}</td>
                        <td>债券发行方式</td>
                        <td>{propsDetail.bondIssueMethodStr}</td>
                    </tr>
                    <tr>
                        <td>债券发行时间</td>
                        <td>{propsDetail.bondIssueDate}</td>
                        <td>债券发行规模</td>
                        <td>{filterThousands(propsDetail.bondIssueScale)}元</td>
                    </tr>
                    <tr>
                        <td>投资金额</td>
                        <td>{filterThousands(propsDetail.amount)}元</td>
                        <td>投资方式</td>
                        <td>{propsDetail.interestMethodStr}</td>
                    </tr>
                    <tr>
                        <td>初始转股价格</td>
                        <td>{filterThousands(propsDetail.conversionPriceInit)}元/股</td>
                        <td>转股期限</td>
                        <td>{propsDetail.conversionPriceTerm}个月</td>
                    </tr>
                    <tr>
                        <td>债券发行期限</td>
                        <td>{propsDetail.bondIssueTerm}年</td>
                        <td>计息方式</td>
                        <td>{propsDetail.interestMethodStr}</td>
                    </tr>
                    {
                       propsDetail.interestMethod=='FIXED'?
                       <tr>
                           <td>债券票面利率</td>
                           <td>{propsDetail.bondInterestRates?propsDetail.bondInterestRates[0]:''}%</td>
                            <td>到期补偿利率</td>
                            <td>{propsDetail.expireCompensateRate}%</td>
                       </tr>:null
                    }
                    {
                       propsDetail.interestMethod=='LADDER'?
                       <>
                            {
                                
                                    (propsDetail.bondInterestRates||[]).map((item,index)=>
                                        <tr key={`kzz${index}`}>
                                            <td>第{index+1}年债券票面利率</td>
                                            <td colSpan="3">{item}%</td>
                                        </tr>
                                    )
                            }
                            <tr>
                                <td>到期补偿利率</td>
                                <td colSpan="3">{propsDetail.expireCompensateRate}%</td>
                            </tr>
                       </>
                       :null
                    }
                    <tr>
                        <td>担保条款</td>
                        <td colSpan="3">{propsDetail.guaranteeClause}</td>
                    </tr>
                    <tr>
                        <td>赎回条款</td>
                        <td colSpan="3">{propsDetail.redemptionClause}</td>
                    </tr>
                    <tr>
                        <td>回售条款</td>
                        <td colSpan="3">{propsDetail.resaleClause}</td>
                    </tr>
                    <tr>
                        <td>下修条款</td>
                        <td colSpan="3">{propsDetail.revisedClause}</td>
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