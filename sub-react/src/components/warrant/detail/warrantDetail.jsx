/* 担保品管理-查看-担保品信息 */
import React, {Component} from 'react';
import {Button} from 'antd';
import '@/assets/css/public.scss';
import CollateralList from "@/components/warrant/collateralList";
import GuaranteeList from "@/components/warrant/guaranteeList";
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord';

class WarrantDetail extends Component {
    state = {
        warrantWrapper: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        let warrantWrapper = record.mainApplyWrapper || record.warrantWrapper || {};
        this.setState({warrantWrapper: warrantWrapper});
        this.$CollateralList.init(record);
        this.$GuaranteeList.init(record);
        if (this.props.showType === 'warrantDetail') {
            this.$WorkFlowRd && this.$WorkFlowRd.getList(warrantWrapper.processId);
        }
    };

    render() {
        return (
            <div className={this.props.showType === 'warrantDetail' ? "fullScreenModal" : ''}>
                {
                    (this.props.showType === 'warrantDetail' || this.props.showType === 'warrantApproval') &&
                    <div>
                        <p className="fullScreenTitle">债务人信息</p>
                        <table className="commonTable">
                            <tbody>
                            <tr>
                                <td>所属资产包</td>
                                <td>{this.state.warrantWrapper.assetsName}</td>
                                <td>所属债务人</td>
                                <td>{this.state.warrantWrapper.obligorName}</td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                }
                {/*抵质押信息*/}
                <CollateralList onRef={ref => this.$CollateralList = ref} showType="detail"/>
                {/*担保人信息*/}
                <GuaranteeList onRef={ref => this.$GuaranteeList = ref} showType="detail"/>
                {
                    this.props.showType === 'warrantDetail' &&
                    <div>
                        <p className="fullScreenTitle" style={{margin: '20px 0'}}>审批记录</p>
                        <WorkFlowRd onRef={ref => this.$WorkFlowRd = ref}/>
                    </div>
                }
                {
                    (this.props.showType !== 'warrantApproval') &&
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                    </div>
                }
            </div>
        );
    }
}

export default WarrantDetail;
