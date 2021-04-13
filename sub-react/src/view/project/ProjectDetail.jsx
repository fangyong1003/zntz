import React, {Component} from 'react'
import { Tabs, Image, Space, Row, Col } from 'antd';
import '@assets/css/public.scss'
const { TabPane } = Tabs;
export default class ProjectDetail extends Component {
    render(){
        const rowData = this.props.rowData || {};
        return(
            <Tabs defaultActiveKey="0" onChange={this.tabCallBack} className="common_tab_card">
                <TabPane tab="项目信息" key="0">
                    {/* 房产类 */}
                    <table className="commonTable" style={{marginTop:'20px'}}>
                        <tbody>
                            <tr>
                                <td>融资方名称</td>
                                <td>{rowData.typeName}</td>
                                <td>融资方证件号</td>
                                <td>{rowData.customerName}</td>
                            </tr>
                            <tr>
                                <td>法人名称</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>法人证件号</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>法人是否实控人</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>实控人名称</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>实控人证件号</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>融资金额</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>融资期限</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>融资方式</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>还款方式</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>年化收益率</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>融资用途</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>管理费率</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>管理费用</td>
                                <td colSpan="3">{rowData.bankAccountName}</td>
                            </tr>
                            <tr>
                                <td>还款来源</td>
                                <td colSpan="3">{rowData.bankAccountName}</td>
                            </tr>
                            <tr>
                                <td>风控措施</td>
                                <td colSpan="3">{rowData.bankAccountName}</td>
                            </tr>
                            <tr>
                                <td>申请说明</td>
                                <td colSpan="3">{rowData.bankAccountName}</td>
                            </tr>
                        </tbody>
                    </table>
                    {/* 权益类 */}
                    <table className="commonTable" style={{marginTop:'20px'}}>
                        <tbody>
                            <tr>
                                <td>项目名称</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>业务类型</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>投资标的</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>投资金额</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>投资周期</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>尽调报告</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>项目资料</td>
                                <td colSpan="3">{rowData.bankAccountName}</td>
                            </tr>
                            <tr>
                                <td>申请说明</td>
                                <td colSpan="3">{rowData.bankAccountName}</td>
                            </tr>
                        </tbody>
                    </table>
                    <Row>
                        <Col span={24}>
                            <Space style={{marginTop:'20px'}}>
                                {
                                    [1,2,3,4,5].map(item=><Image width={142} height={80} key={item}  src="https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png"/>)
                                }
                            </Space>
                        </Col>
                    </Row>
                </TabPane>
                <TabPane tab="合同信息" key="1">
                    <table className="commonTable" style={{marginTop:'20px'}}>
                        <tbody>
                            <tr>
                                <td>标题</td>
                                <td>{rowData.typeName}</td>
                                <td>发起人</td>
                                <td>{rowData.customerName}</td>
                            </tr>
                            <tr>
                                <td>发起部门</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>发起单位</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>项目范围</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>合同类别</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>我方单位</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>对方单位</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>金额</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>合同期限</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>合同预签订日期</td>
                                <td>{rowData.bankAccountName}</td>
                                <td>合同附件</td>
                                <td>{rowData.bankAccountNo}</td>
                            </tr>
                            <tr>
                                <td>相关流程</td>
                                <td colSpan="3">{rowData.bankAccountName}</td>
                            </tr>
                            <tr>
                                <td>申请说明</td>
                                <td colSpan="3">{rowData.bankAccountName}</td>
                            </tr>
                        </tbody>
                    </table>
                </TabPane>
                <TabPane tab="放款信息" key="2">
                    <table className="commonTable" style={{marginTop:'20px'}}>
                        <tbody>
                            <tr>
                                <td>项目名称</td>
                                <td>{rowData.typeName}</td>
                                <td>担保品编号</td>
                                <td>{rowData.customerName}</td>
                            </tr>
                            <tr>
                                <td>收款单位</td>
                                <td>{rowData.typeName}</td>
                                <td>开户银行</td>
                                <td>{rowData.customerName}</td>
                            </tr>
                            <tr>
                                <td>用款日期</td>
                                <td>{rowData.typeName}</td>
                                <td>付款方式</td>
                                <td>{rowData.customerName}</td>
                            </tr>
                            <tr>
                                <td>账号</td>
                                <td>{rowData.typeName}</td>
                                <td>用款类别</td>
                                <td>{rowData.customerName}</td>
                            </tr>
                            <tr>
                                <td>用款金额（小写）</td>
                                <td>{rowData.typeName}</td>
                                <td>用款金额（大写）</td>
                                <td>{rowData.customerName}</td>
                            </tr>
                            <tr>
                                <td>申请说明</td>
                                <td colSpan="3">{rowData.bankAccountName}</td>
                            </tr>
                        </tbody>
                    </table>
                </TabPane>
                <TabPane tab="还款信息" key="3">
                    <table className="commonTable" style={{marginTop:'20px'}}>
                        <tbody>
                            <tr>
                                <td>项目名称</td>
                                <td>{rowData.typeName}</td>
                                <td>还款日期</td>
                                <td>{rowData.customerName}</td>
                            </tr>
                            <tr>
                                <td>还款本金</td>
                                <td>{rowData.typeName}</td>
                                <td>还款利息</td>
                                <td>{rowData.customerName}</td>
                            </tr>
                            <tr>
                                <td>管理费</td>
                                <td>{rowData.typeName}</td>
                                <td>罚息</td>
                                <td>{rowData.customerName}</td>
                            </tr>
                            <tr>
                                <td>还款总额</td>
                                <td colSpan="3">{rowData.bankAccountName}</td>
                            </tr>
                            <tr>
                                <td>申请说明</td>
                                <td colSpan="3">{rowData.bankAccountName}</td>
                            </tr>
                        </tbody>
                    </table>
                </TabPane>
                <TabPane tab="补充信息" key="4">
                    <p style={{marginTop:'20px',fontSize:'14px',color:'#7B7D86'}}>项目名称：<span style={{color:'#36393F'}}>事件到项目</span></p>
                    <table className="longTable">
                        <tbody>
                            <tr style={{color:'#7B7D86'}}>
                                <td>补充说明</td>
                                <td>补充附件</td>
                                <td>补充人</td>
                                <td>补充时间</td>
                            </tr>
                            {
                                [1,2,3,4,5,8].map(item=>
                                <tr key={item}>
                                    <td>{item}</td>
                                    <td>{item}</td>
                                    <td>{item}</td>
                                    <td>{item}</td>
                                </tr>
                                )
                            }
                        </tbody>
                    </table>
                </TabPane>
                <TabPane tab="其他" key="5">
                    <table className="commonTable" style={{marginTop:'20px'}}>
                        <tbody>
                            <tr>
                                <td>项目名称</td>
                                <td>{rowData.typeName}</td>
                                <td>结束日期</td>
                                <td>{rowData.customerName}</td>
                            </tr>
                            <tr>
                                <td>结束原因</td>
                                <td colSpan="3">{rowData.bankAccountName}</td>
                            </tr>
                        </tbody>
                    </table>
                </TabPane>
            </Tabs>
        )
    }
}