/* 单户债权管理-查看 */
import React, {Component} from 'react';
import {Tabs} from 'antd';
import '@/assets/css/public.scss';
import ObligatoryRightBasic from "@/components/obligatory/detail/obligatoryRightBasic";
import WarrantDetail from "@/components/warrant/detail/warrantDetail";
import DisposalRecord from  "@/components/obligatory/detail/disposalRecord";
import WorkRecord from "@/components/obligatory/detail/workRecord";

const {TabPane} = Tabs;

class ObligatoryRightDetail extends Component {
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
                this.$WarrantDetail && this.$WarrantDetail.init(this.props.record || {});
            } else if (activeKey === '3') {
                this.$DisposalRecord && this.$DisposalRecord.init(this.props.record || {});
            } else if (activeKey === '4') {
                this.$WorkRecord && this.$WorkRecord.init(this.props.record || {});
            }
        });
    };

    render() {
        let record = this.props.record || {};
        return (
            <div className="fullScreenModal">
                <Tabs defaultActiveKey={this.state.tabsActiveKey} className="common_tab_card"
                      onChange={this.onTabsChange}>
                    <TabPane tab="基本信息" key="1">
                        <ObligatoryRightBasic record={record} goBack={this.props.goBack}/>
                    </TabPane>
                    <TabPane tab="担保品信息" key="2">
                        <WarrantDetail onRef={ref => this.$WarrantDetail = ref} goBack={this.props.goBack}/>
                    </TabPane>
                    <TabPane tab="处置记录" key="3">
                        <DisposalRecord onRef={ref => this.$DisposalRecord = ref} goBack={this.props.goBack}/>
                    </TabPane>
                    <TabPane tab="工作日志" key="4">
                        <WorkRecord onRef={ref => this.$WorkRecord = ref} goBack={this.props.goBack}/>
                    </TabPane>
                </Tabs>
            </div>
        );
    }
}

export default ObligatoryRightDetail;
