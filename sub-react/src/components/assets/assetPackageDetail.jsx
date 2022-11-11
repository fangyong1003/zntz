/* 资产包管理-查看 */
import React, {Component} from 'react';
import {Button, Tabs} from 'antd';
import '@/assets/css/public.scss';
import {filterThousands} from '@public/';
import ObligatoryRightList from "@/components/obligatory/obligatoryRightList";
import WorkReportsList from "@/components/assets/workReportsList";

const {TabPane} = Tabs;

class AssetPackageDetail extends Component {
    state = {
        tabsActiveKey: '1'
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    onTabsChange = (activeKey) => {
        this.setState({
            tabsActiveKey: activeKey
        }, () => {
            if (activeKey === '2') {
                this.$ObligatoryRightList && this.$ObligatoryRightList.init();
            } else if (activeKey === '3') {
                this.$WorkReportsList && this.$WorkReportsList.init(this.props.record);
            }
        });
    };

    render() {
        let record = this.props.record;
        return (
            <div className="fullScreenModal">
                <Tabs defaultActiveKey={this.state.tabsActiveKey} className="common_tab_card"
                      onChange={this.onTabsChange}>
                    <TabPane tab="基本信息" key="1">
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
                                <td colSpan={record.establishTime ? 1 : 3}>{record.serviceProvider}</td>
                                {record.acquisitionDate && <td>收购日期</td>}
                                {record.acquisitionDate && <td>{record.acquisitionDate}</td>}
                            </tr>
                            </tbody>
                        </table>
                        <div className="FuscreenFooter">
                            <Button className="goldBtn" onClick={this.props.goBack}>关闭</Button>
                        </div>
                    </TabPane>
                    <TabPane tab="单户债权列表" key="2">
                        <ObligatoryRightList onRef={ref => this.$ObligatoryRightList = ref} showType="detail"
                                             goBack={this.props.goBack}/>
                    </TabPane>
                    <TabPane tab="工作简报" key="3">
                        <WorkReportsList onRef={ref => this.$WorkReportsList = ref} goBack={this.props.goBack}/>
                    </TabPane>
                </Tabs>
            </div>
        );
    }
}

export default AssetPackageDetail;
