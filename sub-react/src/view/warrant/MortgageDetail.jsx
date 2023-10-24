import React, {Component} from 'react'
import { Divider, Space } from 'antd';
import { filterQueryString } from '@public/'
import '@assets/css/public.scss'
export default class MortgageDetail extends Component {
    formatHouseData = val => {
        if(val==''||val==undefined||val==null)return []
        if(Object.prototype.toString.call(val).includes('Array')){
            if(val.length>0){
                val.forEach((element,index) => {
                    if(JSON.stringify(element) == "{}"){
                        val.splice(index,1)
                    }
                });
                return val
            }else{
                return []
            }
        }
    }
    render(){
        const detailMsg = this.props.detailMsg || {};
        const lands = this.props.detailMsg?this.props.detailMsg.lands:{};
        const houses = this.formatHouseData(detailMsg.houses||[]);
        return(
            <div>
                <table className="commonTable">
                    <tbody>
                        <tr>
                            <td>项目名称</td>
                            <td>{detailMsg.projectName}</td>
                            <td>担保类型</td>
                            <td>{detailMsg.typeStr}</td>
                        </tr>
                    </tbody>
                </table>
                <Divider orientation="left" style={{fontWeight:'bold'}}>不动产登记证明</Divider>
                <table className="commonTable">
                    <tbody>
                        <tr>
                            <td>权力证书号</td>
                            <td>{detailMsg.certificateNo}</td>
                            <td>证明权利或事项</td>
                            <td>{detailMsg.certificateTypeStr}</td>
                        </tr>
                        <tr>
                            <td>在建⼯程抵押</td>
                            <td>{detailMsg.constructionTag=='1'?'是':'否'}</td>
                            <td>抵押权人</td>
                            <td>{detailMsg.creditorCustomerName}</td>
                        </tr>
                        <tr>
                            <td>抵押人</td>
                            <td>{detailMsg.customerName}</td>
                            <td>抵押人证件号</td>
                            <td>{detailMsg.customerIdNo}</td>
                        </tr>
                        <tr>
                            <td>抵押方式</td>
                            <td>{detailMsg.warrantMethodStr}</td>
                            <td>抵押合同编号</td>
                            <td>{detailMsg.contractNo}</td>
                        </tr>
                        <tr>
                            <td>评估方式</td>
                            <td>{detailMsg.assessmentMethodStr}</td>
                            <td>评估价值（元）</td>
                            <td>{detailMsg.assessmentAmount}</td>
                        </tr>
                        <tr>
                            <td>债权数额（元）</td>
                            <td>{detailMsg.amount}</td>
                            <td>债权起止日</td>
                            <td>{detailMsg.startTime}至{detailMsg.endTime}</td>
                        </tr>
                        <tr>
                            <td>权证</td>
                            <td>
                                <Space>
                                    {
                                        detailMsg.certificateReport?
                                        (detailMsg.certificateReport.split(',')||[]).map(element=><div><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></div>):null
                                    }
                                </Space>
                            </td>
                            <td>抵押合同</td>
                            <td>
                                <Space>
                                    {
                                        detailMsg.contractFile?
                                        (detailMsg.contractFile.split(',')||[]).map(element=><div><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></div>):null
                                    }
                                </Space>
                            </td>
                        </tr>
                        <tr>
                            <td>评估报告</td>
                            <td colSpan={3}>
                                {
                                    detailMsg.assessmentReport?
                                    (detailMsg.assessmentReport.split(',')||[]).map(element=><div><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a></div>):null
                                }
                            </td>
                        </tr>
                        <tr>
                            <td>备注</td>
                            <td colSpan={3}>{detailMsg.remark}</td>
                        </tr>
                    </tbody>
                </table>
                <Divider orientation="left" style={{fontWeight:'bold'}}>土地</Divider>
                <table className="commonTable">
                    <tbody>
                        <tr>
                            <td>权利证书号</td>
                            <td>{lands?lands.landCertificateNo:null}</td>
                            <td>土地使用权人</td>
                            <td>{lands?lands.landCustomerName:null}</td>
                        </tr>
                        <tr>
                            <td>用途</td>
                            <td>{lands?lands.landPurpose:null}</td>
                            <td>使用权面积</td>
                            <td>{lands?lands.landArea:null}</td>
                        </tr>
                        <tr>
                            <td>土地坐落</td>
                            <td colSpan={3}>{lands?lands.landProvince:null}{lands?lands.landCity:null}{lands?lands.landCounty:null}{lands?lands.landAddressDetail:null}</td>
                        </tr>
                        <tr>
                            <td>附记/记事/备注</td>
                            <td colSpan={3}>{lands?lands.landRemark:null}</td>
                        </tr>
                    </tbody>
                </table>
                <Divider orientation="left" style={{fontWeight:'bold'}}>房屋</Divider>
                {
                    (houses || []).map(element=>
                        <table className="commonTable" style={{marginBottom:'20px'}}>
                            <tbody>
                                <tr>
                                    <td>权利证书号</td>
                                    <td>{element.houseCertificateNo}</td>
                                    <td>房屋所有权人</td>
                                    <td>{element.ownerCustomerName}</td>
                                </tr>
                                <tr>
                                    <td>共有人</td>
                                    {
                                        element.coOwnerTag=='1'?<>
                                            <td>{element.coOwnerTag=='1'?'是':null}{element.coOwnerTag=='0'?'否':null}</td>
                                            <td>共有人名称</td>
                                            <td>{element.coOwnerName}</td>
                                        </>:<td colSpan={3}>{element.coOwnerTag=='1'?'是':null}{element.coOwnerTag=='0'?'否':null}</td>
                                    }
                                </tr>
                                <tr>
                                    <td>房屋坐落</td>
                                    {
                                        element.certificateLandTag=='1'?<td colSpan={3}>{element.houseProvince}{element.houseCity}{element.houseCounty}{element.houseAddressDetail}</td>:
                                        <>
                                            <td>{element.houseProvince}{element.houseCity}{element.houseCounty}{element.houseAddressDetail}</td>
                                            <td>权证</td>
                                            <td>
                                                {
                                                    element.houseCertificateReport?
                                                    (element.houseCertificateReport.split(',')||[]).map(elements=><div><a className="goldLink" key={elements} href={elements} target="blank">{filterQueryString(elements)}</a></div>):null
                                                }
                                            </td>
                                        </>
                                    }
                                </tr>
                                <tr>
                                    <td>附记/记事/备注</td>
                                    <td colSpan={3}>{element.houseRemark}</td>
                                </tr>
                            </tbody>
                        </table>
                    )
                }
            </div>
        )
    }
}