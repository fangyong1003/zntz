/* 项目申请-不良资产-查看 */
import React, {Component} from 'react';
import {Tabs} from 'antd';
import '@/assets/css/public.scss';
import AllotmentBasic from "@/components/project/detail/allotmentBasic";
import TransBasic from "@/components/project/detail/transBasic";
import SupplementBasic from "@/components/project/detail/supplementBasic";
import AllotmentDisposalDetail from "@/components/project/disposal/detail/allotmentDisposalDetail";

let {TabPane} = Tabs;

class AllotmentDetailTab extends Component {
    state = {
        tabsActiveKey: '1'
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
        this.$AllotmentBasic.init(this.props.details || {})
    }

    resetTabsActiveKey = () => {
        this.setState({tabsActiveKey: '1'}, () => {
            this.$AllotmentBasic.init(this.props.details || {})
        });
    };
    onTabsChange = (activeKey) => {
        this.props.allotmentDetailTabChange(activeKey);
        this.setState({
            tabsActiveKey: activeKey
        }, () => {
            if (activeKey === '2') {
                this.$TransBasic.init(this.props.details || {});
            } else if (activeKey === '3') {
                this.$SupplementBasic.init(this.props.details || {});
            }
        });
    };
    getAllotment = (typeDetail) => {
        return typeDetail === 'ALLOTMENT_BUYBACK' || typeDetail === 'ALLOTMENT_REAL_RIGHT' || typeDetail === 'ALLOTMENT_MANAGEMENT' || typeDetail === 'ALLOTMENT_OTHER';
    };

    render() {
        let record = this.props.details || {};
        let projectBaseDTO = record.projectBaseDTO || {};

        return (
            <div>
                {
                    (projectBaseDTO.operationType === 'ALLOTMENT_REPAY' || projectBaseDTO.operationType === 'PROJECT_PA_EXTENSION' || projectBaseDTO.operationType === 'PROJECT_PA_ACQUISITION' || projectBaseDTO.operationType === 'PROJECT_PA_OVER') ?
                        <AllotmentDisposalDetail details={record} listType={this.props.listType}
                                                 parWorkflowData={this.props.parWorkflowData}/> :
                        <Tabs defaultActiveKey="1" onChange={this.onTabsChange} className="common_tab_card"
                              activeKey={this.state.tabsActiveKey}>
                            <TabPane tab="基本信息" key="1">
                                <AllotmentBasic onRef={ref => this.$AllotmentBasic = ref}
                                                details={record} listType={this.props.listType}
                                                parWorkflowData={this.props.parWorkflowData}/>
                            </TabPane>
                            <TabPane tab="交易记录" key="2">
                                <TransBasic onRef={ref => this.$TransBasic = ref} details={record}
                                            listType={this.props.listType}
                                            parWorkflowData={this.props.parWorkflowData}/>
                            </TabPane>
                            {
                                this.getAllotment(projectBaseDTO.typeDetail) &&
                                <TabPane tab="补充信息" key="3">
                                    <SupplementBasic onRef={ref => this.$SupplementBasic = ref} details={record}/>
                                </TabPane>
                            }
                        </Tabs>
                }
            </div>
        );
    }
}

export default AllotmentDetailTab;
