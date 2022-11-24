/* 单户债权管理-新增/编辑-处置价值信息 */
import React, {Component} from 'react';
import {Form, Row, Col, Input} from 'antd';
import '@/assets/css/public.scss';
import Big from "big.js";

let {TextArea} = Input;

class DisposalForm extends Component {
    editFormRef = React.createRef();

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        this.editFormRef.current.setFieldsValue(record);
    };
    validatorNumber = (rule, value, callback) => {
        let reg = /^([-+])?\d*(\.\d*)?$/;
        if (value === '' || value === undefined) {
            if (rule.required) {
                callback('不能为空');
            } else {
                callback();
            }
        } else if (reg.test(value)) {
            callback();
            if(rule.field !== 'paybackPeriod') {
                this.onValuesChange();
            }
        } else {
            callback('仅支持数字格式');
        }
    };
    onValuesChange = () => {
        let allValues = this.editFormRef.current.getFieldsValue();
        //整体估值= 抵押物估值 +担保估值+其他估值
        let totalValuation = new Big(allValues.mortgageValuation || 0).plus(new Big(allValues.guaranteeValuation || 0)).plus(new Big(allValues.otherValuation || 0));
        //净回收价 = 计划回现值 - 处置成本
        let netCashBack = new Big(allValues.plannedCashBack || 0).minus(new Big(allValues.disposalCosts || 0));
        this.editFormRef.current.setFieldsValue({
            totalValuation: Number(totalValuation).toFixed(2),
            netCashBack: Number(netCashBack).toFixed(2)
        });
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>处置价值信息</p>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="整体估值：" name="totalValuation"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="抵押物估值：" name="mortgageValuation"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="担保估值：" name="guaranteeValuation"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="其他估值：" name="otherValuation"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="处置成本：" name="disposalCosts"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="计划回现：" name="plannedCashBack"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="净回现：" name="netCashBack"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="回收期限：" name="paybackPeriod"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="月"/>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item label="其他费用支付：" name="otherAmountRemark" className="textareaForm">
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </div>
        );
    }
}

export default DisposalForm;
