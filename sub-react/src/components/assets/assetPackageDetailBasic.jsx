/* 资产包管理-查看-基本信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import {filterThousands} from '@public/';

class AssetPackageDetailBasic extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    render() {
        let record = this.props.record;
        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>资产包信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>资产包编号</td>
                        <td>{record.assetsNo}</td>
                        <td>资产包名称</td>
                        <td>{record.assetsName}</td>
                    </tr>
                    <tr>
                        <td>户数</td>
                        <td>{record.householdsNum}</td>
                        <td>主要所在地</td>
                        <td>{record.address}</td>
                    </tr>
                    <tr>
                        <td>前手</td>
                        <td>{record.previousCustomerName}</td>
                        <td>业务类型</td>
                        <td>{record.typeStr}</td>
                    </tr>
                    <tr>
                        <td>收购方式</td>
                        <td>{record.acquisitionMethodStr}</td>
                        <td>预收购金额（{record.preAcquisitionAmountUnit}）</td>
                        <td>{filterThousands(record.preAcquisitionAmount)}</td>
                    </tr>
                    <tr>
                        <td>我司预投资金额（{record.preInvestmentAmountUnit}）</td>
                        <td>{filterThousands(record.preInvestmentAmount)}</td>
                        <td>投资比例（%）</td>
                        <td>{record.investmentProportion}</td>
                    </tr>
                    <tr>
                        <td>服务商</td>
                        <td colSpan={record.establishTime ? 1 : 3}>{record.serviceProviderName}</td>
                        {record.acquisitionDate && <td>收购日期</td>}
                        {record.acquisitionDate && <td>{record.acquisitionDate}</td>}
                    </tr>
                    </tbody>
                </table>
            </div>
        );
    }
}

export default AssetPackageDetailBasic;
