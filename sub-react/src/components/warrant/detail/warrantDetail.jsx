/* 担保品管理-查看-担保品信息 */
import React, {Component} from 'react';
import {Button, message} from 'antd';
import '@/assets/css/public.scss';
import CollateralList from "@/components/warrant/collateralList";
import GuaranteeList from "@/components/warrant/guaranteeList";

class WarrantDetail extends Component {
    state = {
        record: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        this.setState({record: record});
        this.$CollateralList.init(record);
        this.$GuaranteeList.init(record);
    };

    render() {
        let warrantWrapper = this.state.record.mainApplyWrapper || this.state.record.warrantWrapper || {};
        return (
            <div className="fullScreenModal">
                {
                    (this.props.showType === 'warrantDetail' || this.props.showType === 'warrantApproval') &&
                    <div>
                        <p className="fullScreenTitle" style={{margin: '20px 0'}}>债务人信息</p>
                        <table className="commonTable">
                            <tbody>
                            <tr>
                                <td>所属资产包</td>
                                <td>{warrantWrapper.assetsName}</td>
                                <td>所属债务人</td>
                                <td>{warrantWrapper.obligorName}</td>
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
                    (this.props.showType === 'warrantDetail' || this.props.showType === 'obligatory') &&
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                    </div>
                }
            </div>
        );
    }
}

export default WarrantDetail;
