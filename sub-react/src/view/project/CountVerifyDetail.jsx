import React, {Component} from 'react'
import { Space, Image, Row, Col, Form } from 'antd';
import '@assets/css/public.scss'
import '@assets/css/projectApply.scss'
export default class CountVerifyDetail extends Component {
    formatterType = str =>{
        switch(str){
            case 'EQUITY_KZZ':
                return '权益类-可转债'
            case 'EQUITY_KJZ':
                return '权益类-可交债'
            case 'EQUITY_GP':
                return '权益类-股票'
            case 'DEBT_HOUSE':
                return '债项类-房产类'
            case 'DEBT_NOT_HOUSE':
                return '债项类-非房产类'
            default:
                return ''
        }
    }
    render(){
        const detailMsg = this.props.detailMsg || {};
        const countMsg = this.props.countMsg || {};
        return(
            <>
            {
                detailMsg.type=='DEBT_HOUSE'||detailMsg.type=='DEBT_NOT_HOUSE'?
                    // 房产类 
                    <table className="commonTable">
                    <tbody>
                        <tr>
                            <td>项目名称</td>
                            <td>{detailMsg.name}</td>
                            <td>类型</td>
                            <td>{this.formatterType(detailMsg.type)}</td>
                        </tr>
                        <tr>
                            <td>融资方名称</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.customerName:null}</td>
                            <td>融资方证件号</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.customerNo:null}</td>
                        </tr>
                        <tr>
                            <td>法人名称</td>
                            <td>{detailMsg.projectDebtDetailApply?(detailMsg.projectDebtDetailApply.legalCustomer?detailMsg.projectDebtDetailApply.legalCustomer.name:null):null}</td>
                            <td>法人证件号</td>
                            <td>{detailMsg.projectDebtDetailApply?(detailMsg.projectDebtDetailApply.legalCustomer?detailMsg.projectDebtDetailApply.legalCustomer.certNumber:null):null}</td>
                        </tr>
                        <tr>
                            <td>融资金额</td>
                            <td>{detailMsg.amount}元</td>
                            <td>融资期限</td>
                            <td>{detailMsg.termNum}{detailMsg.termUnit=='MONTH'?'月':null}</td>
                        </tr>
                        <tr>
                            <td>融资方式</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.financingTypeStr:null}</td>
                            <td>还款方式</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.repaymentMethodStr:null}</td>
                        </tr>
                        <tr>
                            <td>投资收益</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.yearRate:null}%</td>
                            <td>融资用途</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.financingPurpose:null}</td>
                        </tr>
                        <tr>
                            <td>管理费率</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.managementYearRate:null}%</td>
                            <td>管理费用</td>
                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.managementAmount:null}元/月</td>
                        </tr>
                        <tr>
                            <td>还款来源</td>
                            <td colSpan="3">{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.repaymentSource:null}</td>
                        </tr>
                        <tr>
                            <td>风控措施</td>
                            <td colSpan="3">{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.riskControlMethod:null}</td>
                        </tr>
                        <tr>
                            <td>营业执照</td>
                            <td>
                                <Space>
                                    {
                                        (detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.licence:'')?
                                        (detailMsg.projectDebtDetailApply.licence.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                    }
                                </Space>
                            </td>
                            <td>法人身份证</td>
                            <td>
                                <Space>
                                    {   (detailMsg.projectDebtDetai?detailMsg.projectDebtDetailApply.legalCustomer.certPath:'')?
                                        (detailMsg.projectDebtDetailApply.legalCustomer.certPath||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                    }
                                </Space>
                            </td>
                        </tr>
                        <tr>
                            <td>实控人身份证</td>
                            <td>
                                <Space>
                                    {
                                    (detailMsg.projectDebtDetai?detailMsg.projectDebtDetailApply.actualCustomer.certPath:'')?
                                        (detailMsg.projectDebtDetailApply.actualCustomer.certPath||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                    }
                                </Space>
                            </td>
                            <td>尽调报告</td>
                            <td>
                                <Space>
                                    {
                                        detailMsg.dueDiligenceReport?
                                        (detailMsg.dueDiligenceReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">尽调报告</a>):null
                                    }
                                </Space>
                            </td>
                        </tr>
                        <tr>
                            <td>项目材料</td>
                            <td colSpan="3">
                                <Space>
                                    {
                                        detailMsg.projectMaterialReport?
                                        (detailMsg.projectMaterialReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">项目资料</a>):null
                                    }
                                </Space>
                            </td>
                        </tr>
                    </tbody>
                </table>
                :
                // 权益类
                <table className="commonTable" style={{marginTop:'20px'}}>
                    <tbody>
                        <tr>
                            <td>项目名称</td>
                            <td>{detailMsg.name}</td>
                            <td>业务类型</td>
                            <td>{this.formatterType(detailMsg.type)}</td>
                        </tr>
                        <tr>
                            <td>投资标的</td>
                            <td>{detailMsg.projectRemark}</td>
                            <td>投资金额</td>
                            <td>{detailMsg.amount}</td>
                        </tr>
                        <tr>
                            <td>投资周期</td>
                            <td>{detailMsg.termNum}{detailMsg.termUnit=='MONTH'?'月':null}</td>
                            <td>尽调报告</td>
                            <td>
                                {
                                    detailMsg.dueDiligenceReport?
                                    (detailMsg.dueDiligenceReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">尽调报告</a>):null

                                }
                            </td>
                        </tr>
                        <tr>
                            <td>项目资料</td>
                            <td colSpan="3">
                                {
                                    detailMsg.projectMaterialReport?
                                    (detailMsg.projectMaterialReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">项目资料</a>):null
                                }
                            </td>
                        </tr>
                    </tbody>
                </table>
                }
                <p className="fullScreenTitle" style={{marginTop:'20px'}}>评审意见统计</p>
                <table className="longTable" style={{marginTop:'20px'}}>
                    <tbody>
                        <tr style={{color:'#5B5B5B!important',fontSize:'16px!important',fontWeight:'500!important'}}>
                            <td style={{background:'#FAF9F8'}}>评委会委员姓名</td>
                            <td style={{background:'#FAF9F8'}}>表决意见</td>
                            <td style={{background:'#FAF9F8'}}>理由或说明</td>
                        </tr>
                        {
                            (countMsg.reviewOperatorList || []).map(element=>
                                <tr>
                                    <td>{element.operatorName}</td>
                                    <td>{element.operationTypeStr}</td>
                                    <td>{element.remark}</td>
                                </tr>
                                )
                        }
                    </tbody>
                </table>
                <Form className="common_formStyle accountForm projectDetailForm">
                    <Row>
                        <Col>
                            <Form.Item label="表决结果：">{countMsg.voteResult}</Form.Item>
                        </Col>
                    </Row>
                </Form>
            </>
        )
    }
}