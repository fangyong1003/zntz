/* 单户债权管理-查看-债务人基本信息 */
import React, {Component} from "react";
import {filterThousands} from '@public/';
import '@/assets/css/public.scss';
import {Input} from "antd";
let {TextArea} = Input;

class ObligorDetail extends Component {

    initInvestApplyList = (record) => {
        let investApplyList = [];
        let investList = record.investApplyList || record.investList || [];
        if (investList.length > 0) {
            investApplyList = investList.map((item, i) => {
                return <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{item.companyName}</td>
                    <td>{item.companyNature}</td>
                    <td>{item.companyAddress}</td>
                    <td>{filterThousands(item.registerAmount)}</td>
                    <td>{item.investProportion}</td>
                    <td>{item.remark}</td>
                </tr>;
            });
        } else {
            investApplyList.push(
                <tr key={1}>
                    <td colSpan={7} style={{textAlign: 'center'}}>暂无数据</td>
                </tr>
            );
        }
        return investApplyList;
    };
    initAssetsApplyList = (record) => {
        let assetsApplyList = [];
        let assetsList = record.assetsApplyList || record.assetsList || [];
        if (assetsList.length > 0) {
            assetsApplyList = assetsList.map((item, i) => {
                return <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{item.assetsType}</td>
                    <td>{item.assetsAddress}</td>
                    <td>{item.ownerName}</td>
                    <td>{item.certificateNo}</td>
                    <td>{item.areaNum}</td>
                    <td>{item.remark}</td>
                </tr>;
            });
        } else {
            assetsApplyList.push(
                <tr key={1}>
                    <td colSpan={7} style={{textAlign: 'center'}}>暂无数据</td>
                </tr>
            );
        }
        return assetsApplyList;
    };

    render() {
        let record = this.props.record || {};
        let obligorApplyWrapper = record.obligorApplyWrapper || record.obligorWrapper || {};
        let investApplyList = this.initInvestApplyList(record);
        let assetsApplyList = this.initAssetsApplyList(record);

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>债务人基本信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>债务人编号</td>
                        <td>{obligorApplyWrapper.obligorNo}</td>
                        <td>债务人名称</td>
                        <td>{obligorApplyWrapper.obligorName}</td>
                    </tr>
                    <tr>
                        <td>曾用名</td>
                        <td>{obligorApplyWrapper.obligorBeforeName}</td>
                        <td>法人代表</td>
                        <td>{obligorApplyWrapper.legalName}</td>
                    </tr>
                    <tr>
                        <td>法人代表联系方式</td>
                        <td>{obligorApplyWrapper.legalPhone}</td>
                        <td>企业性质</td>
                        <td>{obligorApplyWrapper.companyNature}</td>
                    </tr>
                    <tr>
                        <td>实际控制人</td>
                        <td>{obligorApplyWrapper.actualName}</td>
                        <td>实际控制人联系方式</td>
                        <td>{obligorApplyWrapper.actualPhone}</td>
                    </tr>
                    <tr>
                        <td>企业工商状态</td>
                        <td>{obligorApplyWrapper.companyStatus}</td>
                        <td>注册地址</td>
                        <td>{obligorApplyWrapper.companyAddress}</td>
                    </tr>
                    <tr>
                        <td>实际经营地址</td>
                        <td>{obligorApplyWrapper.companyRealAddress}</td>
                        <td>注册资金（元）</td>
                        <td>{filterThousands(obligorApplyWrapper.companyRegisterCapital)}</td>
                    </tr>
                    <tr>
                        <td>担保方式</td>
                        <td>{obligorApplyWrapper.warrantTypeStr}</td>
                        <td>是否对外投资</td>
                        <td>{obligorApplyWrapper.investTagStr}</td>
                    </tr>
                    <tr>
                        <td>有无其他资产</td>
                        <td>{obligorApplyWrapper.otherAssetsTagStr}</td>
                        <td>所在地</td>
                        <td>{obligorApplyWrapper.area}</td>
                    </tr>
                    <tr>
                        <td>备注</td>
                        <td colSpan={3}>
                            <TextArea value= {obligorApplyWrapper.remark} readOnly bordered={false} autoSize style={{paddingLeft:'0'}}/>
                        </td>
                    </tr>
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>对外投资信息</p>
                <table className="commonTableLine commonTableFixed">
                    <tbody>
                    <tr className="titleLine">
                        <td style={{width: '70px'}}>序号</td>
                        <td>企业名称</td>
                        <td>企业性质</td>
                        <td>注册地址</td>
                        <td>注册资金（元）</td>
                        <td>投资比例（%）</td>
                        <td>备注</td>
                    </tr>
                    {investApplyList}
                    </tbody>
                </table>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>主债务人其他资产信息</p>
                <table className="commonTableLine commonTableFixed">
                    <tbody>
                    <tr className="titleLine">
                        <td style={{width: '70px'}}>序号</td>
                        <td>资产类型</td>
                        <td>资产位置</td>
                        <td>所有权人</td>
                        <td>权证号</td>
                        <td>面积（平方米）</td>
                        <td>备注</td>
                    </tr>
                    {assetsApplyList}
                    </tbody>
                </table>
            </div>
        );
    }
}

export default ObligorDetail;
