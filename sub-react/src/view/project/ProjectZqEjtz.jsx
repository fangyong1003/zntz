import React, {Component} from 'react'
import { Space } from 'antd';
import { filterQueryString } from '@public/'
import '@assets/css/public.scss'
export default class ProjectZqEtz extends Component {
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
                        <td>上市公司名称</td>
                        <td>{propsDetail.customerName}</td>
                        <td>上市公司性质</td>
                        <td>{propsDetail.companyNatureStr}</td>
                    </tr>
                    <tr>
                        <td>两高一剩行业</td>
                        <td>{propsDetail.companyExcessTag==1?'是':'否'}</td>
                        <td>股票简称</td>
                        <td>{propsDetail.stockName}</td>
                    </tr>
                    <tr>
                        <td>股票代码</td>
                        <td>{propsDetail.stockNo}</td>
                        <td>股票上市场所</td>
                        <td>{propsDetail.stockPlaceStr}</td>
                    </tr>
                    <tr>
                        <td>股票上市板块</td>
                        <td>{propsDetail.stockPlateStr}</td>
                        <td>风险警示或退市整理股票</td>
                        <td>{propsDetail.warningStock==1?'是':'否'}</td>
                    </tr>
                    <tr>
                        <td>总股本</td>
                        <td>{propsDetail.totalEquity}股</td>
                        <td>总市值</td>
                        <td>{propsDetail.totalValue}元</td>
                    </tr>
                    <tr>
                        <td>流通股</td>
                        <td>{propsDetail.tradableNum}股</td>
                        <td>流通市值</td>
                        <td>{propsDetail.tradableValue}元</td>
                    </tr>
                    <tr>
                        <td>投资金额</td>
                        <td>{propsDetail.amount}元</td>
                        <td>投资方式</td>
                        <td>{propsDetail.investMethodStr}</td>
                    </tr>
                    <tr>
                        <td>预期买入价格区间</td>
                        <td colSpan="3">{propsDetail.purchaseAmount}元/股</td>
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