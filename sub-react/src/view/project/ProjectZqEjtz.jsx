import React, {Component} from 'react'
import { Space } from 'antd';
import { filterQueryString } from '@public/'
import '@assets/css/public.scss'
export default class ProjectZqEtz extends Component {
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
                        <td>上市公司名称</td>
                        <td></td>
                        <td>上市公司性质</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>两高一剩行业</td>
                        <td></td>
                        <td>股票简称</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>股票代码</td>
                        <td></td>
                        <td>股票上市场所</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>股票上市板块</td>
                        <td></td>
                        <td>风险警示或退市整理股票</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>总股本</td>
                        <td></td>
                        <td>总市值</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>流通股</td>
                        <td></td>
                        <td>流通市值</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>投资金额</td>
                        <td></td>
                        <td>投资方式</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>预期买入价格区间</td>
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