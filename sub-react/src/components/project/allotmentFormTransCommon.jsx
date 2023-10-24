/* 项目申请-配资类-新增/编辑/信息变更/处置-交易信息 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, Select} from 'antd';
import '@/assets/css/public.scss';

let {Option} = Select;

class AllotmentFormTransCommon extends Component {
    serviceFeeRateUnitRef = React.createRef();
    state = {
        rateYearDaysOptions: [//资金占用费年计费天数
            {label: '360天', value: '360'},
            {label: '365天', value: '365'}
        ],
        repaymentMethodOptions: [//资金占用费还款方式
            {label: '按月付息，到期还本', value: 'MONTH'},
            {label: '按季付息，到期还本', value: 'QUARTERLY'},
            {label: '按年付息，到期还本', value: 'YEAR'}
        ],
        serviceFeeTypeOptions: [//管理费类型
            {label: '固定费率', value: '固定费率'}
        ],
        serviceFeePaymentMethodOptions: [//管理支付方式
            {label: '一次性支付', value: '一次性支付'},
            {label: '按月支付', value: '按月支付'},
            {label: '按年支付', value: '按年支付'}
        ],
        serviceFeeRateUnit: '%/月',
        serviceFeeRateAfter: ''
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    initUint = () => {
        let serviceFeeRateAfter = (
            <Select defaultValue={this.state.serviceFeeRateUnit} className="select-after"
                    onChange={value => this.unitChange(value, 'serviceFeeRate')}
                    ref={this.serviceFeeRateUnitRef} disabled={this.props.showType === 'allotmentDisposal'}>
                <Option value="%/月">%/月</Option>
                <Option value="%/年">%/年</Option>
            </Select>
        );
        this.setState({serviceFeeRateAfter: serviceFeeRateAfter});
    };
    setServiceFeeRateUnit = (serviceFeeRateUnit) => {
        this.setState({serviceFeeRateUnit: serviceFeeRateUnit || '%/月'}, () => {
            this.initUint();
        });
    };
    unitChange = (value, type) => {
        this.setState({[`${type}Unit`]: value});
        this[`${type}UnitRef`].current.blur();
    };
    validatorNumber = (rule, value, callback, reg) => {
        reg = reg ? reg : /^\d*(\.\d*)?$/;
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
        let isDisposal = this.props.showType === 'allotmentDisposal';
        return (
            <>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="资金占用费：" name="rate"
                               rules={[{required: !isDisposal, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="%/年" disabled={isDisposal}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="资金占用费年计费天数：" name="rateYearDays"
                               rules={[{required: !isDisposal, message: '不能为空'}]}>
                        <Select options={this.state.rateYearDaysOptions} disabled={isDisposal}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="资金占用费还款方式：" name="repaymentMethod"
                               rules={[{required: !isDisposal, message: '不能为空'}]}>
                        <Select options={this.state.repaymentMethodOptions} disabled={isDisposal}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="管理费类型：" name="serviceFeeType"
                               rules={[{required: !isDisposal, message: '不能为空'}]}>
                        <Select options={this.state.serviceFeeTypeOptions} disabled={isDisposal}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}} className="addonAfter">
                    <Form.Item label="管理费率：" name="serviceFeeRate"
                               rules={[{required: false, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" addonAfter={this.state.serviceFeeRateAfter}
                               disabled={isDisposal}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="管理费说明：" name="serviceFeeRemark">
                        <Input placeholder="请输入" disabled={isDisposal}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="管理费支付方式：" name="serviceFeePaymentMethod"
                               rules={[{required: !isDisposal, message: '不能为空'}]}>
                        <Select options={this.state.serviceFeePaymentMethodOptions} disabled={isDisposal}/>
                    </Form.Item>
                </Col>
            </>
        );
    }
}

export default AllotmentFormTransCommon;
