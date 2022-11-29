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
    }

    getAllotmentDisposal = (operationType) => {
        return operationType === 'ALLOTMENT_REPAY' || operationType === 'PROJECT_PA_EXTENSION' || operationType === 'PROJECT_PA_ACQUISITION' || operationType === 'PROJECT_PA_OVER';
    };
    init = (record) => {
        this.setState({tabsActiveKey: '1'});
        let {projectBaseDTO = {}} = record;
        if(this.getAllotmentDisposal(projectBaseDTO.operationType)) {
            this.$AllotmentDisposalDetail.init()
        } else {
            this.$AllotmentBasic.init(projectBaseDTO);
        }
    };
    resetTab = () => {
        this.setState({tabsActiveKey: '1'});
    };
    onTabsChange = (activeKey) => {
        this.props.allotmentDetailTabChange(activeKey);
        this.setState({
            tabsActiveKey: activeKey
        }, () => {
            if (activeKey === '2') {
                this.$TransBasic.init(this.props.details || {});
            } else if (activeKey === '3') {
                this.$SupplementBasic.init();
            }
        });
    };

    render() {
        let record = this.props.details || {};
        let projectBaseDTO = record.projectBaseDTO || {};

        return (
            <div>
                {
                    this.getAllotmentDisposal(projectBaseDTO.operationType) ?
                        <AllotmentDisposalDetail onRef={ref => this.$AllotmentDisposalDetail = ref}
                                                 details={record} listType={this.props.listType}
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
                                (this.props.supplementMsg.list || []).length > 0 &&
                                <TabPane tab="补充信息" key="3">
                                    <SupplementBasic onRef={ref => this.$SupplementBasic = ref}
                                                     record={projectBaseDTO}/>
                                </TabPane>
                            }
                        </Tabs>
                }
            </div>
        );
    }
}

export default AllotmentDetailTab;
