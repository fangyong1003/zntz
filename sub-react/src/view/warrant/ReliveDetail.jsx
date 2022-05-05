import React, {Component} from 'react'
import { Divider, Modal, Button } from 'antd'
import WorkFlowRecord from '@/components/workFlow/WorkFlowRecord.jsx'
import '@assets/css/public.scss'
export default class ReliveDetail extends Component {
    state = {
        visibles:false,
    }
    looRecord = () => {
        if(this.props.detailMsg&&this.props.detailMsg.relieveDetail){
            this.$RecordDetail.getList(this.props.detailMsg.relieveDetail.processId);
        }
        this.setState({
            visibles:true
        })
    }
    closeRecords = () => {
        this.setState({
            visibles:false
        })
    }
    render(){
        const detailMsg = this.props.detailMsg.relieveDetail || {};
        return(
            <div>
                <Divider orientation="left" style={{fontWeight:'bold'}}>解除</Divider>
                <table className="commonTable">
                    <tbody>
                        <tr>
                            <td>解除日期</td>
                            <td colSpan={3}>{detailMsg?detailMsg.applyTime:null}</td>
                        </tr>
                        <tr>
                            <td>解除原因</td>
                            <td colSpan={3}>{detailMsg?detailMsg.remark:null}</td>
                        </tr>
                        <tr>
                            <td>审批记录</td>
                            <td colSpan={3}>
                                <span onClick={this.looRecord} className="goldLink" style={{cursor:'pointer'}}>查看</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <Modal title="审批记录" forceRender visible={this.state.visibles} style={{minWidth:'960px'}} onCancel={this.closeRecords}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeRecords}>关 闭</Button>,
                    ]}>
                    <WorkFlowRecord onRef={ref => this.$RecordDetail=ref}/>
                </Modal>
            </div>
        )
    }
}