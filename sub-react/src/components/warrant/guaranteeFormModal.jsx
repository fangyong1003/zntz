/* 担保品管理-编辑-担保人信息 */
import React, {Component} from "react";
import '@/assets/css/public.scss';
import {Button, Col, Form, Input, Modal, Row, Select} from "antd";

let {TextArea} = Input;

class GuaranteeFormModal extends Component {
    editFormRef = React.createRef();
    state = {
        modalVisible: false,
        modalType: '',
        record: {},
        companyNatureOptions: [//企业性质
            {label: '有限责任公司', value: '有限责任公司'},
            {label: '国有企业', value: '国有企业'},
            {label: '国企控股', value: '国企控股'},
            {label: '其他有限责任公司', value: '其他有限责任公司'},
            {label: '全民所有制', value: '全民所有制'},
            {label: '集体所有制', value: '集体所有制'},
            {label: '股份公司', value: '股份公司'},
            {label: '有限合伙', value: '有限合伙'},
            {label: '联营', value: '联营'},
            {label: '其他', value: '其他'}
        ],
        companyStatusOptions: [//企业工商状态
            {label: '存续', value: '存续'},
            {label: '在业', value: '在业'},
            {label: '吊销', value: '吊销'},
            {label: '注销', value: '注销'},
            {label: '迁入', value: '迁入'},
            {label: '迁出', value: '迁出'},
            {label: '停业', value: '停业'},
            {label: '清算', value: '清算'}
        ],
        warrantMethodOptions: [//担保方式
            {label: '本息担保', value: '本息担保'},
            {label: '最高额担保', value: '最高额担保'}
        ],
        isMaxAmountRequired: false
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
        this.setState({modalVisible: false, isMaxAmountRequired: false});
    };
    submit = () => {
        this.editFormRef.current.validateFields().then(values => {
            this.props.addGuarantee(values);
            this.closeModal();
        }).catch(errorInfo => {
            console.log(errorInfo);
        });
    };
    warrantMethodChange = value => {
        this.setState({isMaxAmountRequired: value === '最高额担保'});
        this.editFormRef.current.validateFields(['maxAmount']);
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
            <Modal title="担保人信息" width={960} visible={this.state.modalVisible} onCancel={this.closeModal}
                   maskClosable={false} className="moDalF4bg"
                   footer={[
                       <Button className="defaultBtn" onClick={this.closeModal}>取消</Button>,
                       <Button className="goldBtn" onClick={this.submit}>保存</Button>
                   ]}>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle" labelCol={{flex: '150px'}}>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="担保人名称：" name="name" rules={[{required: true, message: '不能为空'}]}
                                       className="controlInputForm">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="法人代表：" name="legalName" className="controlInputForm">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="法人代表联系方式：" name="legalPhone" className="controlInputForm">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="注册地址：" name="companyAddress" className="controlInputForm">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="实际控制人：" name="actualName" className="controlInputForm">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="实际控制人联系方式：" name="actualPhone" className="controlInputForm">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="企业性质：" name="companyNature" className="controlInputForm">
                                <Select options={this.state.companyNatureOptions}/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="企业工商状态：" name="companyStatus" className="controlInputForm">
                                <Select options={this.state.companyStatusOptions}/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="企业注册号/身份证号：" name="idNo" className="controlInputForm">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="担保方式：" name="warrantMethod" className="controlInputForm">
                                <Select options={this.state.warrantMethodOptions} onChange={this.warrantMethodChange}/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="最高额担保额：" name="maxAmount" className="controlInputForm"
                                       rules={[{
                                           required: this.state.isMaxAmountRequired,
                                           validator: this.validatorNumber
                                       }]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item label="备注：" name="remark" className="textareaForm marginC">
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
        );
    }
}

export default GuaranteeFormModal;
