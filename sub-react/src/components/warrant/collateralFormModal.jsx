/* 担保品管理-编辑-抵质押信息 */
import React, {Component} from "react";
import '@/assets/css/public.scss';
import {Button, Col, Form, Input, Modal, Row, Select} from "antd";

let {TextArea} = Input;

class CollateralFormModal extends Component {
    editFormRef = React.createRef();
    state = {
        modalVisible: false,
        modalType: '',
        record: {},
        typeOptions: [//抵押物类型
            {label: '普通住宅', value: '普通住宅'},
            {label: '商业及办公', value: '商业及办公'},
            {label: '商业用地', value: '商业用地'},
            {label: '工业用地', value: '工业用地'},
            {label: '综合用地', value: '综合用地'},
            {label: '设备', value: '设备'},
            {label: '其他', value: '其他'}
        ],
        natureOptions: [//抵押物性质
            {label: '出让', value: '出让'},
            {label: '租赁', value: '租赁'},
            {label: '划拨', value: '划拨'},
            {label: '其他', value: '其他'}
        ],
        seqCodeOptions: [//抵押顺位
            {label: '第一顺位', value: '第一顺位'},
            {label: '第二顺位', value: '第二顺位'},
            {label: '第三顺位', value: '第三顺位'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    openModal = (type, record) => {
        this.setState({modalVisible: true, record: record || {}, modalType: type}, () => {
            if (type === 'edit') {
                this.editFormRef.current.setFieldsValue(record);
            }
        });
    };
    closeModal = () => {
        this.editFormRef.current.resetFields();
        this.setState({modalVisible: false});
    };
    submit = () => {
        this.editFormRef.current.validateFields().then(values => {
            this.props.addCollateral(values);
            this.closeModal();
        }).catch(errorInfo => {
            console.log(errorInfo);
        });
    };
    validatorNumber = (rule, value, callback) => {
        let reg = /^\d*(\.\d*)?$/;
        if (value === '' || value === undefined) {
            if (rule.required) {
                callback('不能为空');
            } else {
                callback();
            }
        } else if (reg.test(value)) {
            callback();
        } else {
            callback('仅支持数字格式');
        }
    };

    render() {
        return (
            <Modal title="抵质押信息" width={960} visible={this.state.modalVisible} onCancel={this.closeModal}
                   maskClosable={false} className="moDalF4bg"
                   footer={[
                       <Button className="defaultBtn" onClick={this.closeModal}>取消</Button>,
                       <Button className="goldBtn" onClick={this.submit}>保存</Button>
                   ]}>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        {
                            this.state.modalType !== 'add' &&
                            <Col span={12}>
                                <Form.Item label="资产编号：" name="collateralNo" className="controlInputForm">
                                    <Input placeholder="请输入" disabled/>
                                </Form.Item>
                            </Col>
                        }
                        <Col span={12}>
                            <Form.Item label="所有权人名称：" name="ownerName" rules={[{required: true, message: '不能为空'}]}
                                       className="controlInputForm">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="抵押物地址：" name="address" rules={[{required: true, message: '不能为空'}]}
                                       className="controlInputForm">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="抵押物类型：" name="type" rules={[{required: true, message: '不能为空'}]}
                                       className="controlInputForm">
                                <Select options={this.state.typeOptions}/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="抵押物性质：" name="nature" className="controlInputForm">
                                <Select options={this.state.natureOptions}/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="权证号：" name="certificateNo" rules={[{required: true, message: '不能为空'}]}
                                       className="controlInputForm">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="面积（m²）：" name="area" className="controlInputForm">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="抵押顺位：" name="seqCode" rules={[{required: true, message: '不能为空'}]}
                                       className="controlInputForm">
                                <Select options={this.state.seqCodeOptions}/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="最高抵押额：" name="maxAmount" className="controlInputForm"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="最新估值：" name="newAmount" className="controlInputForm"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="处置价值：" name="disposalAmount" className="controlInputForm"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item label="备注：" name="remark" className="textareaForm">
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
        );
    }
}

export default CollateralFormModal;
