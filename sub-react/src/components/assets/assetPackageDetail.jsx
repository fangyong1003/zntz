/* 资产包管理-查看 */
import React, {Component} from 'react';
import {Button, Tabs} from 'antd';
import '@/assets/css/public.scss';
import ObligatoryRightList from "@/components/obligatory/obligatoryRightList";
import WorkReportsList from "@/components/assets/workReportsList";
import AssetPackageDetailBasic from "@/components/assets/assetPackageDetailBasic";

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
                        <AssetPackageDetailBasic record={record}/>
                        <div className="FuscreenFooter">
                            <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                        </div>
                    </TabPane>
                    <TabPane tab="单户债权列表" key="2">
                        <ObligatoryRightList onRef={ref => this.$ObligatoryRightList = ref} showType="assetPackage"
                                             goBack={this.props.goBack}/>
                    </TabPane>
                    <TabPane tab="工作简报" key="3">
                        <WorkReportsList onRef={ref => this.$WorkReportsList = ref}/>
                        <div className="FuscreenFooter">
                            <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                        </div>
                    </TabPane>
                </Tabs>
            </div>
        );
    }
}

export default AssetPackageDetail;
