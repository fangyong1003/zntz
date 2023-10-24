/* 资产包管理-查看 */
import React, {Component} from 'react';
import {Button, Tabs} from 'antd';
import '@/assets/css/public.scss';
import ObligatoryRightList from "@/components/obligatory/obligatoryRightList";
import WorkReportsList from "@/components/assets/workReportsList";
import AssetPackageDetailBasic from "@/components/assets/assetPackageDetailBasic";
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord';
import ObligatoryRightDetail from "@/components/obligatory/detail/obligatoryRightDetail";

const {TabPane} = Tabs;

class AssetPackageDetail extends Component {
    state = {
        tabsActiveKey: '1',
        showToggle: 1, //1-查看列表，2-单户债权查看
        rowData: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = () => {
        if (this.state.tabsActiveKey === '1') {
            this.$WorkFlowRd && this.$WorkFlowRd.getList(this.props.record.procInstId);
        }
    };
    onTabsChange = (activeKey) => {
        this.setState({
            tabsActiveKey: activeKey
        }, () => {
            if (activeKey === '2') {
                this.$ObligatoryRightList && this.$ObligatoryRightList.init();
            } else if (activeKey === '3') {
                this.$WorkReportsList && this.$WorkReportsList.init();
            }
        });
    };
    goBack = () => {
        this.setState({showToggle: 1}, () => {
            this.$ObligatoryRightList && this.$ObligatoryRightList.init();
        });
    };
    showDetail = (record, detail) => {
        this.setState({showToggle: 2, rowData: detail}, () => {
            this.$ObligatoryRightDetail.init(record);
        });
    };

    render() {
        let record = this.props.record;
        return (
            <div>
                {
                    this.state.showToggle === 1 &&
                    <div className="fullScreenModal">
                        <Tabs defaultActiveKey={this.state.tabsActiveKey} className="common_tab_card"
                              onChange={this.onTabsChange}>
                            <TabPane tab="基本信息" key="1" style={{marginTop: '20px'}}>
                                <AssetPackageDetailBasic record={record}/>
                                {/*审批记录*/}
                                <p className="fullScreenTitle" style={{margin: '20px 0'}}>审批记录</p>
                                <WorkFlowRd onRef={ref => this.$WorkFlowRd = ref}/>
                                <div className="FuscreenFooter">
                                    <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                                </div>
                            </TabPane>
                            <TabPane tab="单户债权列表" key="2">
                                <ObligatoryRightList onRef={ref => this.$ObligatoryRightList = ref}
                                                     showType="assetPackage"
                                                     record={record} goBack={this.props.goBack}
                                                     showDetail={(record, detail) => this.showDetail(record, detail)}/>
                            </TabPane>
                            <TabPane tab="工作简报" key="3">
                                <WorkReportsList onRef={ref => this.$WorkReportsList = ref} record={record}/>
                                <div className="FuscreenFooter">
                                    <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                                </div>
                            </TabPane>
                        </Tabs>
                    </div>
                }
                {
                    this.state.showToggle === 2 &&
                    <ObligatoryRightDetail onRef={ref => this.$ObligatoryRightDetail = ref}
                                           record={this.state.rowData}
                                           showType="assetPackage"
                                           goBack={isQuery => this.goBack(isQuery)}/>
                }
            </div>
        );
    }
}

export default AssetPackageDetail;
