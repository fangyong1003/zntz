/* 担保品管理-查看-担保品信息 */
import React, {Component} from 'react';
import {Button, message} from 'antd';
import '@/assets/css/public.scss';
import * as API from '@/api/index';
import CollateralDetail from "@/components/warrant/detail/collateralDetail";
import GuaranteeDetail from "@/components/warrant/detail/guaranteeDetail";

class WarrantDetail extends Component {
    state = {
        applyDetail: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        this.getList(record);
    };
    getList = (record) => {
        let params = {applyId: record.warrantId};
        API.GET(`/${API.ApiPath}/v1/obligor/warrant/apply/detail`, params).then(res => {
            if (res.code === '000000') {
                let data = res.data ? res.data : {};
                this.setState({applyDetail: data});
            } else {
                message.error(res.msg, 5);
                this.setState({applyDetail: {}});
            }
        });
    };


    render() {
        return (
            <div>
                {/*抵质押信息*/}
                <CollateralDetail record={this.state.applyDetail}/>
                {/*担保人信息*/}
                <GuaranteeDetail record={this.state.applyDetail}/>
                <div className="FuscreenFooter">
                    <Button className="goldBtn" onClick={this.props.goBack}>关闭</Button>
                </div>
            </div>
        );
    }
}

export default WarrantDetail;
