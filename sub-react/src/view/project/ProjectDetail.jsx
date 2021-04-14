import React, {Component} from 'react'
import { Tabs, Image, Space, Row, Col, Collapse } from 'antd';
import '@assets/css/public.scss'
import '@assets/css/payVerifyDetail.scss'
const { TabPane } = Tabs;
const { Panel } = Collapse;
export default class ProjectDetail extends Component {
    render(){
        const rowData = this.props.rowData || {};
        const HeaderContent = props => {
            return (  
                <table className="commonTable" style={{marginTop:0}}>
                    <tbody>
                        <tr className="tabTitle">
                            <td>申请时间</td>
                            <td>{props.content.applyTime}</td>
                            <td>审批时间</td>
                            <td>{props.content.overTime}</td>
                            <td>审批记录</td>
                            <td>
                                <Button type="link" onClick={this.props.openVerifyDetail} className="goldLink">查看</Button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            )
        }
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
                    <Collapse defaultActiveKey={['0']} ghost>
                        {
                            (rowData.aa||[1,2,3,5,7,8]).map((element,index)=>
                                <Panel header={<HeaderContent content={element}/>} showArrow={false}>
                                    <table className="longTable" style={{marginTop:0}}>
                                        <tbody>
                                            <tr className="tabTitle">
                                                <td colSpan={(this.props.keyStatus==1||this.props.keyStatus==2)?7:6} style={{fontSize:'16px'}}>账户信息</td>
                                            </tr>
                                            <tr>
                                                <td style={{minWidth:'250px'}}>用款单位</td>
                                                <td style={{minWidth:'250px'}}>收款单位</td>
                                                <td style={{width:'150px'}}>用款金额（元）</td>
                                                <td style={{width:'120px'}}>支付方式</td>
                                                <td style={{width:'180px'}}>支付性质</td>
                                                {
                                                    (this.props.keyStatus==1||this.props.keyStatus==2)?
                                                    <>
                                                        <td style={{width:'150px'}}>支付状态</td>
                                                    </>:null
                                                }
                                                <td style={{width:'150px'}}>备注</td>
                                            </tr>
                                            {
                                                (element.detailHistoryList||[]).map((item,index)=>
                                                <tr>
                                                    <td>
                                                        <p>客户名称：{item.expendCustomerName}</p>
                                                        <p>银行户名：{item.expendAccountName}</p>
                                                        <p>银行账号：{item.expendAccountNo}</p>
                                                        <p>银行名称：{item.expendBankName}</p>
                                                    </td>
                                                    <td>
                                                        <p>客户名称：{item.incomeCustomerName}</p>
                                                        <p>银行户名：{item.incomeAccountName}</p>
                                                        <p>银行账号：{item.incomeAccountNo}</p>
                                                        <p>银行名称：{item.incomeBankName}</p>
                                                        <p>银行行号：{item.incomeBankNo}</p>
                                                    </td>
                                                    <td>{item.amount}</td>
                                                    <td>
                                                        <PayMentType paymentType={item.paymentType}/>
                                                    </td>
                                                    <td>
                                                        <PayMentXZ rowData={item}/>
                                                    </td>
                                                    {
                                                        (this.props.keyStatus==1||this.props.keyStatus==2)?
                                                        <>
                                                        <td>{item.payStatusStr}</td>
                                                        </>:null
                                                    }
                                                    <td>{item.payResult}</td>
                                                </tr>)
                                            }
                                        </tbody>
                                    </table>
                                </Panel>
                            )
                        }
                    </Collapse>
                </TabPane>
                <TabPane tab="放款信息" key="2">
                    <Collapse defaultActiveKey={['0']} ghost>
                        {
                            (rowData.aa||[1,2,3,5,7,8]).map((element,index)=>
                                <Panel header={<HeaderContent content={element}/>} showArrow={false}>
                                    <table className="longTable" style={{marginTop:0}}>
                                        <tbody>
                                            <tr className="tabTitle">
                                                <td colSpan={(this.props.keyStatus==1||this.props.keyStatus==2)?7:6} style={{fontSize:'16px'}}>账户信息</td>
                                            </tr>
                                            <tr>
                                                <td style={{minWidth:'250px'}}>用款单位</td>
                                                <td style={{minWidth:'250px'}}>收款单位</td>
                                                <td style={{width:'150px'}}>用款金额（元）</td>
                                                <td style={{width:'120px'}}>支付方式</td>
                                                <td style={{width:'180px'}}>支付性质</td>
                                                {
                                                    (this.props.keyStatus==1||this.props.keyStatus==2)?
                                                    <>
                                                        <td style={{width:'150px'}}>支付状态</td>
                                                    </>:null
                                                }
                                                <td style={{width:'150px'}}>备注</td>
                                            </tr>
                                            {
                                                (element.detailHistoryList||[]).map((item,index)=>
                                                <tr>
                                                    <td>
                                                        <p>客户名称：{item.expendCustomerName}</p>
                                                        <p>银行户名：{item.expendAccountName}</p>
                                                        <p>银行账号：{item.expendAccountNo}</p>
                                                        <p>银行名称：{item.expendBankName}</p>
                                                    </td>
                                                    <td>
                                                        <p>客户名称：{item.incomeCustomerName}</p>
                                                        <p>银行户名：{item.incomeAccountName}</p>
                                                        <p>银行账号：{item.incomeAccountNo}</p>
                                                        <p>银行名称：{item.incomeBankName}</p>
                                                        <p>银行行号：{item.incomeBankNo}</p>
                                                    </td>
                                                    <td>{item.amount}</td>
                                                    <td>
                                                        <PayMentType paymentType={item.paymentType}/>
                                                    </td>
                                                    <td>
                                                        <PayMentXZ rowData={item}/>
                                                    </td>
                                                    {
                                                        (this.props.keyStatus==1||this.props.keyStatus==2)?
                                                        <>
                                                        <td>{item.payStatusStr}</td>
                                                        </>:null
                                                    }
                                                    <td>{item.payResult}</td>
                                                </tr>)
                                            }
                                        </tbody>
                                    </table>
                                </Panel>
                            )
                        }
                    </Collapse>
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