/* 项目申请-配资类-新增/编辑/信息变更-交易信息 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker, Select} from 'antd';
import '@/assets/css/public.scss';

let {Option} = Select;

class AllotmentFormTrans extends Component {
    serviceFeeRateUnitRef = React.createRef();
    state = {
        rateYearDaysOptions: [//资金占用费年计费天数
            {label: '360天', value: '360'},
            {label: '365天', value: '365'}
        ],
        repaymentMethodOptions: [//资金占用费还款方式
            {label: '按月付息，到期还本', value: '按月付息，到期还本'},
            {label: '按季付息，到期还本', value: '按季付息，到期还本'},
            {label: '按年付息，到期还本', value: '按年付息，到期还本'}
        ],
        serviceFeeTypeOptions: [//管理费类型
            {label: '固定费率', value: '固定费率'}
        ],
        serviceFeePaymentMethodOptions: [//管理支付方式
            {label: '一次性支付', value: '一次性支付'},
            {label: '按月支付', value: '按月支付'},
            {label: '按年支付', value: '按年支付'}
        ],
        transModelOptions: [//交易结构模式
            {label: '收益权转让类', value: '收益权转让类'},
            {label: '合伙企业类', value: '合伙企业类'},
            {label: '债权转让类', value: '债权转让类'},
            {label: '其他', value: '其他'}
        ],
        debtTransNumOptions: [//债权流转次数
            {label: '一手包', value: '1'},
            {label: '二手包', value: '2'}
        ],
        serviceFeeRateUnit: '%/月',
        serviceFeeRateAfter: ''
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
        let serviceFeeRateAfter = (
            <Select defaultValue={this.state.serviceFeeRateUnit} className="select-after"
                    onChange={value => this.unitChange(value, 'serviceFeeRate')}
                    ref={this.serviceFeeRateUnitRef}>
                <Option value="%/月">%/月</Option>
                <Option value="%/年">%/年</Option>
            </Select>
        );
        this.setState({serviceFeeRateAfter: serviceFeeRateAfter});
    }

    setServiceFeeRateUnit = (serviceFeeRateUnit) => {
        this.setState({serviceFeeRateUnit: serviceFeeRateUnit});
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
    calRate = () => {
        this.props.calRate();
    };

    render() {
        return (
            <Row>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="交易金额：" name="amount"
                               rules={[{required: true, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="元" onChange={this.calRate}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="首付款金额：" name="firstAmount"
                               rules={[{required: true, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="元"/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="配资金额：" name="allotmentAmount"
                               rules={[{required: true, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="元" onChange={this.calRate}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="配资比例：" name="allotmentRate"
                               rules={[{required: false, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="%" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="配资期限：" name="allotmentTerm"
                               rules={[{
                                   required: true,
                                   validator: (rule, value, callback) => this.validatorNumber(rule, value, callback, /^\d*?$/)
                               }]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="月"/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="提前还款期限：" name="prepaymentTerm"
                               rules={[{
                                   required: true,
                                   validator: (rule, value, callback) => this.validatorNumber(rule, value, callback, /^\d*?$/)
                               }]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="月" defaultValue="3"/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="资金占用费：" name="rate"
                               rules={[{required: true, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="%/年"/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="资金占用费年计费天数：" name="rateYearDays" rules={[{required: true, message: '不能为空'}]}>
                        <Select options={this.state.rateYearDaysOptions}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="资金占用费还款方式：" name="repaymentMethod"
                               rules={[{required: true, message: '不能为空'}]}>
                        <Select options={this.state.repaymentMethodOptions}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="管理费类型：" name="serviceFeeType" rules={[{required: true, message: '不能为空'}]}>
                        <Select options={this.state.serviceFeeTypeOptions}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}} className="addonAfter">
                    <Form.Item label="管理费率：" name="serviceFeeRate"
                               rules={[{required: false, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" addonAfter={this.state.serviceFeeRateAfter}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="管理费说明：" name="serviceFeeRemark">
                        <Input placeholder="请输入"/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="管理费支付方式：" name="serviceFeePaymentMethod"
                               rules={[{required: true, message: '不能为空'}]}>
                        <Select options={this.state.serviceFeePaymentMethodOptions}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="交易结构模式：" name="transModel"
                               rules={[{required: true, message: '不能为空'}]}>
                        <Select options={this.state.transModelOptions}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="债权流转次数：" name="debtTransNum"
                               rules={[{required: true, message: '不能为空'}]}>
                        <Select options={this.state.debtTransNumOptions}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="预计交易时间" name="proTransDate" rules={[{required: true, message: '不能为空'}]}>
                        <DatePicker format="YYYY-MM-DD"/>
                    </Form.Item>
                </Col>
            </Row>
        );
    }
}

export default AllotmentFormTrans;
