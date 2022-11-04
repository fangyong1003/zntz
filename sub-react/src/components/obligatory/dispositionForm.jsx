/* 单户债权管理-新增/编辑-处置价值信息 */
import React, {Component} from 'react';
import {Form, Row, Col, Input} from 'antd';
import '@/assets/css/public.scss';
import Big from "big.js";

let {TextArea} = Input;

class DispositionForm extends Component {
    editFormRef = React.createRef();

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        this.editFormRef.current.setFieldsValue(record);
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
    onValuesChange = (changedValues, allValues) => {
        let amount1 = new Big(allValues.amount2 || 0).plus(new Big(allValues.amount3 || 0)).plus(new Big(allValues.amount4 || 0));
        let amount7 = new Big(allValues.amount6 || 0).minus(new Big(allValues.amount5 || 0));
        this.editFormRef.current.setFieldsValue({
            amount1: Number(amount1).toFixed(2),
            amount7: Number(amount7).toFixed(2)
        });
    };

    render() {
        return (
            <div className="fullScreenModal">
                <p className="fullScreenTitle">处置价值信息</p>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}
                      onValuesChange={this.onValuesChange}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="整体估值：" name="amount1"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="抵押物估值：" name="amount2"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="担保估值：" name="amount3"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="其他估值：" name="amount4"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="处置成本：" name="amount5"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="计划回现：" name="amount6"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="净回现：" name="amount7"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="回收期限：" name="line"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="月"/>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item label="其他费用支付：" name="packageName" className="textareaForm marginC">
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </div>
        );
    }
}

export default DispositionForm;
