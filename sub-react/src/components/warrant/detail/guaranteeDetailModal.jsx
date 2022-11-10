/* 担保品管理-查看-担保人信息 */
import React, {Component} from "react";
import {filterThousands} from '@public/';
import '@/assets/css/public.scss';
import {Button, Modal} from "antd";

class GuaranteeDetailModal extends Component {
    state = {
        modalVisible: false,
        record: {}
    };

    openModal = (record) => {
        this.setState({modalVisible: true, record: record || {}});
    };
    closeModal = () => {
        this.setState({modalVisible: false});
    };

    render() {
        let record = this.state.record;
        return (
            <Modal title="担保人信息" width={960} visible={this.state.modalVisible} onCancel={this.closeModal}
                   maskClosable={false} className="moDalF4bg"
                   footer={[
                       <Button className="goldBtn" onClick={this.closeModal}>关闭</Button>
                   ]}>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>担保人名称</td>
                        <td>{record.name}</td>
                        <td>法人代表</td>
                        <td>{record.legalName}</td>
                    </tr>
                    <tr>
                        <td>法人联系方式</td>
                        <td>{record.legalPhone}</td>
                        <td>注册地址</td>
                        <td>{record.companyAddress}</td>
                    </tr>
                    <tr>
                        <td>实际控制人</td>
                        <td>{record.actualName}</td>
                        <td>实际控制人联系方式</td>
                        <td>{record.actualPhone}</td>
                    </tr>
                    <tr>
                        <td>企业性质</td>
                        <td>{record.companyNature}</td>
                        <td>企业工商状态</td>
                        <td>{record.companyStatus}</td>
                    </tr>
                    <tr>
                        <td>企业注册号/身份证号</td>
                        <td>{record.idNo}</td>
                        <td>担保方式</td>
                        <td>{record.warrantMethod}</td>
                    </tr>
                    <tr>
                        <td>最高担保额（元）</td>
                        <td>{filterThousands(record.maxAmount)}</td>
                        <td>备注</td>
                        <td>{record.remark}</td>
                    </tr>
                    </tbody>
                </table>
            </Modal>
        );
    }
}

export default GuaranteeDetailModal;
