import React, {Component} from 'react'
import { Space } from 'antd';
import { filterQueryString } from '@public/'
import '@assets/css/public.scss'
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
                        <td>发行人名称</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>股票简称</td>
                        <td></td>
                        <td>股票代码</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>股票上市场所</td>
                        <td></td>
                        <td>股票上市板块</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>股票总股本</td>
                        <td></td>
                        <td>股票总市值</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>定增发行规模</td>
                        <td></td>
                        <td>募集金额</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>限售期限</td>
                        <td></td>
                        <td>证监会通过公告日</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>我司拟参与定增金额</td>
                        <td></td>
                        <td>是否有价格上限</td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>我司参与定增价格上限</td>
                        <td></td>
                        <td></td>
                        <td></td>
                    </tr>
                    <tr>
                        <td>募集用途</td>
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