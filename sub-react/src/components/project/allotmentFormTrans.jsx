/* 项目申请-配资类-新增/编辑/信息变更-交易信息 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker, Select} from 'antd';
import '@/assets/css/public.scss';
import AllotmentFormTransCommon from "@/components/project/allotmentFormTransCommon";

class AllotmentFormTrans extends Component {
    state = {
        transModelOptions: [//交易结构模式
            {label: '收益权转让类', value: '收益权转让类'},
            {label: '合伙企业类', value: '合伙企业类'},
            {label: '债权转让类', value: '债权转让类'},
            {label: '其他', value: '其他'}
        ],
        debtTransNumOptions: [//债权流转次数
            {label: '一手包', value: '1'},
            {label: '二手包', value: '2'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    initUint = () => {
        this.$AllotmentFormTransCommon.initUint();
    };
    setServiceFeeRateUnit = (serviceFeeRateUnit) => {
        this.$AllotmentFormTransCommon.setServiceFeeRateUnit(serviceFeeRateUnit);
    };
    getServiceFeeRateUnit = () => {
        return this.$AllotmentFormTransCommon.state.serviceFeeRateUnit;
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
        let isDisposal = this.props.showType === 'allotmentDisposal';
        return (
            <>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="交易金额：" name="amount"
                               rules={[{required: !isDisposal, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="元" onChange={this.calRate} disabled={isDisposal}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="首付款金额：" name="firstAmount"
                               rules={[{required: !isDisposal, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="元" disabled={isDisposal}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="配资金额：" name="allotmentAmount"
                               rules={[{required: !isDisposal, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="元" onChange={this.calRate} disabled={isDisposal}/>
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
                                   required: !isDisposal,
                                   validator: (rule, value, callback) => this.validatorNumber(rule, value, callback, /^\d*?$/)
                               }]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="月" disabled={isDisposal}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="提前还款期限：" name="prepaymentTerm"
                               rules={[{
                                   required: !isDisposal,
                                   validator: (rule, value, callback) => this.validatorNumber(rule, value, callback, /^\d*?$/)
                               }]}
                               initialValue="3"
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="月" disabled={isDisposal}/>
                    </Form.Item>
                </Col>
                <AllotmentFormTransCommon onRef={ref => this.$AllotmentFormTransCommon = ref}
                                          showType={this.props.showType}/>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="交易结构模式：" name="transModel"
                               rules={[{required: !isDisposal, message: '不能为空'}]}>
                        <Select options={this.state.transModelOptions} disabled={isDisposal}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="债权流转次数：" name="debtTransNum"
                               rules={[{required: !isDisposal, message: '不能为空'}]}>
                        <Select options={this.state.debtTransNumOptions} disabled={isDisposal}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="预计交易时间" name="proTransDate"
                               rules={[{required: !isDisposal, message: '不能为空'}]}>
                        <DatePicker format="YYYY-MM-DD" disabled={isDisposal}/>
                    </Form.Item>
                </Col>
            </>
        );
    }
}

export default AllotmentFormTrans;
