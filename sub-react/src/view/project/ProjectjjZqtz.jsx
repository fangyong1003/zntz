import React, {Component} from 'react'
import { Space } from 'antd';
import { filterQueryString } from '@public/'
import '@assets/css/public.scss'
export default class ProjectjjZqtz extends Component {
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
                        <td>基金管理人名称</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>基金管理人证件类型</td>
                        <td></td>
                        <td>基金管理人证件号</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>法人/执行事务合伙人名称</td>
                        <td></td>
                        <td>法人/执行事务合伙人证件类型</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>法人/执行事务合伙人证件号</td>
                        <td></td>
                        <td>基金名称</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>基金募集规模</td>
                        <td></td>
                        <td>基金存续期</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>基金出资方式</td>
                        <td></td>
                        <td>基金管理方式</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>基金管理费率</td>
                        <td></td>
                        <td>投资方式</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>投资金额</td>
                        <td>元</td>
                        <td></td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>基金投资范围</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>基金投资策略</td>
                        <td colSpan="3">{detailMsg.specialRemark}</td>
                    </tr>
                    <tr>
                        <td>基金投资限制</td>
                        <td colSpan="3">{detailMsg.specialRemark}</td>
                    </tr>
                    <tr>
                        <td>基金收益分配</td>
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