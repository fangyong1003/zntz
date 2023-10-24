/* 单户债权管理-自营处置申请-回款确认 */
import React, {Component} from 'react';
import {Form, Col, Input, Select, message} from 'antd';
import '@/assets/css/public.scss';
import * as API from '@/api/index';

let timer = null;

class DisposalRepayBasicForm extends Component {
    state = {
        repayMethodOptions: [//回款方式
            {label: '协议和解', value: '协议和解'},
            {label: '执行打款', value: '执行打款'}
        ],
        staffOptions: []
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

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
            this.props.onValuesChange();
        } else {
            callback('仅支持数字格式');
        }
    };
    selectSearch = (value) => {
        if (value) {
            clearTimeout(timer);
            timer = setTimeout(async () => {
                this.getStaffOptions(value);
            }, 500);
        } else {
            this.setState({staffOptions: []});
        }
    };
    getStaffOptions = (value) => {
        return API.POST('/common/sys/v1/operator/list', {
            nameOrPhoneNum: value,
            pageNum: 1,
            pageSize: 10
        }).then(res => {
            if (res.code === '000000') {
                let staffOptions = [];
                let data = res.data || {};
                (data.list || []).forEach((item) => {
                    staffOptions.push({
                        label: item.name,
                        value: item.id,
                        info: item
                    });
                });
                this.setState({staffOptions: staffOptions});
            } else {
                this.setState({staffOptions: []});
                message.error(res.msg);
            }
        });
    };
    selectChange = (value, option) => {
        option = option.info;
        if (value) {
            this.props.setFieldsValue({
                managerId: option.id,
                managerName: option.name
            });
        }
    };

    render() {
        return (
            <>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="债权本金：" name="principal">
                        <Input placeholder="请输入" suffix="元" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="债权利息：" name="interest">
                        <Input placeholder="请输入" suffix="元" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="剩余本金：" name="remainPrincipal">
                        <Input placeholder="请输入" suffix="元" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="剩余利息：" name="remainInterest">
                        <Input placeholder="请输入" suffix="元" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="回款本金：" name="realPrincipal"
                               rules={[{required: true, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="元"/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="回款利息：" name="realInterest"
                               rules={[{required: true, validator: this.validatorNumber}]}
                               validateTrigger={['onChange']}>
                        <Input placeholder="请输入" suffix="元"/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="回款本息：" name="totalRealPrincipalInterest">
                        <Input placeholder="请输入" suffix="元" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="当前剩余本金：" name="currentRemainPrincipal">
                        <Input placeholder="请输入" suffix="元" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="当前剩余利息：" name="currentRemainInterest">
                        <Input placeholder="请输入" suffix="元" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="清收责任人：" name="managerName"
                               rules={[{required: true, message: '不能为空'}]}>
                        <Select showSearch defaultActiveFirstOption={false}
                                showArrow={false} filterOption={false}
                                options={this.state.staffOptions}
                                onSearch={this.selectSearch}
                                onChange={this.selectChange}/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="回款方式：" name="repayMethod" rules={[{required: true, message: '不能为空'}]}>
                        <Select options={this.state.repayMethodOptions}/>
                    </Form.Item>
                </Col>
            </>
        );
    }
}

export default DisposalRepayBasicForm;
