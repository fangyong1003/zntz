import React, {Component} from 'react'
import { Space } from 'antd';
import '@assets/css/public.scss'
import { filterQueryString } from '@public/'
export default class ProjectGqFss extends Component {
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
                        <td>申报类型</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>融资方名称</td>
                        <td></td>
                        <td>融资方证件号</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>法人名称</td>
                        <td></td>
                        <td>法人证件号</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>法人是否是实控人</td>
                        <td></td>
                        <td>实控人名称</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>实控人证件号</td>
                        <td></td>
                        <td>投资轮次</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>投资金额</td>
                        <td>元</td>
                        <td>投资股数</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>投后股权占比</td>
                        <td></td>
                        <td>退出方式</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>转股期限</td>
                        <td></td>
                        <td>计息方式</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>债券票面利率</td>
                        <td></td>
                        <td>到期补偿利率</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>交易结构条款</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>先决条件条款</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>承诺与保证条款</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>公司治理条款</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>反稀释条款</td>
                        <td colSpan="3">{detailMsg.specialRemark}</td>
                    </tr>
                    <tr>
                        <td>估值调整条款</td>
                        <td colSpan="3">{detailMsg.specialRemark}</td>
                    </tr>
                    <tr>
                        <td>出售权条款</td>
                        <td colSpan="3">{detailMsg.specialRemark}</td>
                    </tr>
                    <tr>
                        <td>清算优先权条款</td>
                        <td colSpan="3">{detailMsg.specialRemark}</td>
                    </tr>
                    <tr>
                        <td>其他条款</td>
                        <td colSpan="3">{detailMsg.specialRemark}</td>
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
                        <td>尽调报告</td>
                        <td colSpan="3">{detailMsg.processRemark}</td>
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