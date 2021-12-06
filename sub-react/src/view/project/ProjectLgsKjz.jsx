import React, {Component} from 'react'
import { Space } from 'antd';
import '@assets/css/public.scss'
import { filterQueryString } from '@public/'
export default class ProjectLgsKjz extends Component {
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
                        <td>债券发行人名称</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>标的公司名称</td>
                        <td></td>
                        <td>标的股票简称</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>标的股票代码</td>
                        <td></td>
                        <td>标的股票上市场所</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>标的股票上市板块</td>
                        <td></td>
                        <td>债券发行方式</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>债券发行时间</td>
                        <td></td>
                        <td>债券发行规模</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>投资金额</td>
                        <td>元</td>
                        <td>投资方式</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>初始转股价格</td>
                        <td></td>
                        <td>转股期限</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>债券发行期限</td>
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
                        <td>担保条款</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>赎回条款</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>回售条款</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>下修条款</td>
                        <td colSpan="3"></td>
                    </tr>
                    <tr>
                        <td>其他条款</td>
                        <td colSpan="3"></td>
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