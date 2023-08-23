/* 担保品管理-查看-抵质押信息 */
import React, {Component} from "react";
import {filterThousands} from '@public/';
import '@/assets/css/public.scss';
import {Button, Modal, Card, Input} from "antd";

let {TextArea} = Input;

class CollateralDetailModal extends Component {
    state = {
        modalVisible: false,
        record: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    openModal = (record) => {
        this.setState({modalVisible: true, record: record || {}});
    };
    closeModal = () => {
        this.setState({modalVisible: false});
    };

    render() {
        let record = this.state.record;
        return (
            <Modal title="抵质押信息" width={960} visible={this.state.modalVisible} onCancel={this.closeModal}
                   maskClosable={false} className="moDalF4bg"
                   footer={[
                       <Button className="goldBtn" onClick={this.closeModal}>关闭</Button>
                   ]}>
                <Card style={{borderRadius: '10px'}}>
                    <table className="commonTable">
                        <tbody>
                        <tr>
                            <td>资产编号</td>
                            <td>{record.collateralNo}</td>
                            <td>所有权人名称</td>
                            <td>{record.ownerName}</td>
                        </tr>
                        <tr>
                            <td>抵押物地址</td>
                            <td>{record.address}</td>
                            <td>抵押物类型</td>
                            <td>{record.type}</td>
                        </tr>
                        <tr>
                            <td>抵押物性质</td>
                            <td>{record.nature}</td>
                            <td>权证号</td>
                            <td>{record.certificateNo}</td>
                        </tr>
                        <tr>
                            <td>面积（m²）</td>
                            <td>{record.area}</td>
                            <td>抵押顺位</td>
                            <td>{record.seqCode}</td>
                        </tr>
                        <tr>
                            <td>最高抵押额（元）</td>
                            <td>{filterThousands(record.maxAmount)}</td>
                            <td>最新估值（元）</td>
                            <td>{filterThousands(record.newAmount)}</td>
                        </tr>
                        <tr>
                            <td>处置价值（元）</td>
                            <td colSpan={3}>{filterThousands(record.disposalAmount)}</td>
                        </tr>
                        <tr>
                            <td>备注</td>
                            <td colSpan={3}>
                                <TextArea value={record.remark} readOnly bordered={false} autoSize
                                          style={{paddingLeft: '0'}}/>
                            </td>
                        </tr>
                        </tbody>
                    </table>
                </Card>
            </Modal>
        );
    }
}

export default CollateralDetailModal;
