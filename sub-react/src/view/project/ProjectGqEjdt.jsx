import React, {Component} from 'react'
import { Space } from 'antd';
import { filterQueryString } from '@public/'
import '@assets/css/public.scss'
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
                        <td>发行人名称</td>
                        <td>{propsDetail.financingCustomerName}</td>
                    </tr>
                    <tr>
                        <td>股票简称</td>
                        <td>{propsDetail.stockName}</td>
                        <td>股票代码</td>
                        <td>{propsDetail.stockNo}</td>
                    </tr>
                    <tr>
                        <td>股票上市场所</td>
                        <td>{propsDetail.stockPlaceStr}</td>
                        <td>股票上市板块</td>
                        <td>{propsDetail.stockPlateStr}</td>
                    </tr>
                    <tr>
                        <td>股票总股本</td>
                        <td>{propsDetail.totalEquity}万股</td>
                        <td>股票总市值</td>
                        <td>{propsDetail.totalValue}万元</td>
                    </tr>
                    <tr>
                        <td>定增发行规模</td>
                        <td>{propsDetail.increaseIssueScale}万元</td>
                        <td>募集金额</td>
                        <td>{propsDetail.amount}万元</td>
                    </tr>
                    <tr>
                        <td>限售期限</td>
                        <td>{propsDetail.restrictedTerm}个月</td>
                        <td>证监会通过公告日</td>
                        <td>{propsDetail.passedDate}</td>
                    </tr>
                    <tr>
                        <td>我司拟参与定增金额</td>
                        <td>{propsDetail.participateAmount}万元</td>
                        <td>是否有价格上限</td>
                        <td>{propsDetail.priceCapTag==1?'是':'否'}</td>
                    </tr>
                    <tr>
                        <td>我司参与定增价格上限</td>
                        <td>{propsDetail.priceCap}元/股</td>
                        <td></td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>募集用途</td>
                        <td colSpan="3">{propsDetail.purpose}</td>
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
                                    (propsDetail.dueDiligenceReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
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