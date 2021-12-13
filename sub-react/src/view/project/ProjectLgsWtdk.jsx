import React, {Component} from 'react'
import { Space, Image } from 'antd';
import '@assets/css/public.scss'
import { filterQueryString } from '@public/'
import SpicialNode from '@view/project/SpicialNode.jsx'
export default class ProjectLgsWtdk extends Component {
    render(){
        const propsDetail = this.props.details||{};
        const serviceUnitStr = val => {//管理费用单位
            switch(val){
                case 'YUAN':
                    return '元'
                case 'MONTH':
                    return '元/月'
                case 'QUARTER':
                    return '元/季'
                case 'YEAR':
                    return '元/年'
                default:
                    return ''
            }
        }
        const termUnitStr = val => {//投资期限单位
            switch(val){
                case '月':
                    return '个月'
                case '年':
                    return '年'
                default:
                    return ''
            }
        }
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
                        <td>融资人名称</td>
                        <td>{propsDetail.financingCustomerName}</td>
                    </tr>
                    <tr>
                        <td>融资人证件号</td>
                        <td colSpan="3">{propsDetail.financingCustomerIdNo}</td>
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
                        <td>投资金额</td>
                        <td>{propsDetail.amount}元</td>
                        <td>投资期限</td>
                        <td>{propsDetail.term}{termUnitStr(propsDetail.termUnit)}</td>
                    </tr>
                    <tr>
                        <td>还款方式</td>
                        <td>{propsDetail.repaymentMethodStr}</td>
                        <td>年利率</td>
                        <td>{propsDetail.interestRate}%</td>
                    </tr>
                    <tr>
                        <td>年计息天数</td>
                        <td>{propsDetail.rateYearDays}天</td>
                        <td>管理费用</td>
                        <td>{propsDetail.serviceFee}{serviceUnitStr(propsDetail.serviceFeeUnit)}</td>
                    </tr>
                    <tr>
                        <td>资金用途</td>
                        <td colSpan="3">{propsDetail.purpose}</td>
                    </tr>
                    <tr>
                        <td>还款来源</td>
                        <td colSpan="3">{propsDetail.repaymentSource}</td>
                    </tr>
                    <tr>
                        <td>增信措施</td>
                        <td colSpan="3">
                            {
                                (propsDetail.creditMethod||[]).map((item,index)=><p colSpan="3">{index+1}、 {item}</p>)
                            }
                        </td>
                    </tr>
                    <tr>
                        {
                            propsDetail.legalCustomerName?<>
                            <td>营业执照</td>
                            <td>
                                <Space>
                                    {
                                        propsDetail.financingCustomerIdPath?
                                        (propsDetail.financingCustomerIdPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                    }
                                </Space>
                            </td>
                            <td>法人身份证</td>
                            <td>
                                <Space>
                                {       propsDetail.legalCustomerIdPath?
                                        (propsDetail.legalCustomerIdPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                    }
                                </Space>
                            </td>
                            </>:<>
                            <td>营业执照</td>
                            <td colSpan="3">
                                <Space>
                                    {
                                        propsDetail.financingCustomerIdPath?
                                        (propsDetail.financingCustomerIdPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                    }
                                </Space>
                            </td>
                            </>
                        }
                    </tr>
                    <tr>
                        {
                            
                            propsDetail.legalControlTag==0?<>
                                <td>实控人身份证</td>
                                <td>
                                    <Space>
                                        {
                                        propsDetail.controlCustomerIdPath?
                                            (propsDetail.controlCustomerIdPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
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
                    <tr>
                        <td>特殊事项</td>
                        <td colSpan="3">{propsDetail.specialRemark}</td>
                    </tr>
                    <tr>
                        <td>申请说明</td>
                        <td colSpan="3">{propsDetail.processRemark}</td>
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
                                    (propsDetail.otherReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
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