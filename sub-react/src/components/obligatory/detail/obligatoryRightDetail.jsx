/* 单户债权管理-查看 */
import React, {Component} from 'react';
import {Button, message, Tabs} from 'antd';
import '@/assets/css/public.scss';
import * as API from '@/api/index';
import ObligatoryRightDetailBasic from "@/components/obligatory/detail/obligatoryRightDetailBasic";
import WarrantDetail from "@/components/warrant/detail/warrantDetail";
import DisposalRecord from "@/components/obligatory/detail/disposalRecord";
import WorkRecord from "@/components/obligatory/detail/workRecord";
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord.jsx';

const {TabPane} = Tabs;

class ObligatoryRightDetail extends Component {
    state = {
        tabsActiveKey: '1'
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        if (this.state.tabsActiveKey === '1') {
            this.$WorkFlowRd && this.$WorkFlowRd.getList(record.processId);
        }
    };
    onTabsChange = (activeKey) => {
        this.setState({
            tabsActiveKey: activeKey
        }, () => {
            if (activeKey === '2') {
                this.getDetail(this.props.record).then((detail) => {
                    if (detail) {
                        this.$WarrantDetail && this.$WarrantDetail.init(detail);
                    }
                });
            } else if (activeKey === '3') {
                this.$DisposalRecord && this.$DisposalRecord.init(this.props.record || {});
            } else if (activeKey === '4') {
                this.$WorkRecord && this.$WorkRecord.init(this.props.record || {});
            }
        });
    };
    getDetail = (record) => {
        let obligorApplyWrapper = record.obligorApplyWrapper || record.obligorWrapper || {};
        let url = `/${API.ApiPath}/v1/obligor/warrant/detail/obligor/no`;
        let params = {obligorNo: obligorApplyWrapper.obligorNo};
        return API.GET(url, params).then((res) => {
            if (res.code === '000000') {
                return res.data;
            } else {
                message.error(res.msg);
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
                        <ObligatoryRightDetailBasic record={record} goBack={this.props.goBack}
                                                    showType={this.props.showType}/>
                        <p className="fullScreenTitle" style={{margin: '20px 0'}}>审批记录</p>
                        <WorkFlowRd onRef={ref => this.$WorkFlowRd = ref}/>
                        <div className="FuscreenFooter">
                            <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                        </div>
                    </TabPane>
                    <TabPane tab="担保品信息" key="2">
                        <WarrantDetail onRef={ref => this.$WarrantDetail = ref} goBack={this.props.goBack}
                                       showType={this.props.showType}/>
                    </TabPane>
                    <TabPane tab="处置记录" key="3">
                        <DisposalRecord onRef={ref => this.$DisposalRecord = ref} goBack={this.props.goBack}
                                        showType={this.props.showType}/>
                    </TabPane>
                    <TabPane tab="工作日志" key="4">
                        <WorkRecord onRef={ref => this.$WorkRecord = ref} goBack={this.props.goBack}
                                    showType={this.props.showType}/>
                    </TabPane>
                </Tabs>
            </div>
        );
    }
}

export default ObligatoryRightDetail;
