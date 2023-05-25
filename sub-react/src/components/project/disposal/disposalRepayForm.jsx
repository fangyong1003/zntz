/* 项目申请-配资处置申请-还款信息 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker, Select, message} from 'antd';
import '@/assets/css/public.scss';
import Big from "big.js";
import * as API from '@/api/index';
import UploadFile from "@/components/common/uploadFile";
import {filterQueryString} from '@/public/';
import moment from "moment";

let {TextArea} = Input;
let timer = null;

class DisposalRepayForm extends Component {
    formRef = React.createRef();
    state = {
        repaymentMethodOptions: [//还款类型
            {label: '按期还款', value: '按期还款'},
            {label: '提前还款', value: '提前还款'},
            {label: '部分还款', value: '部分还款'},
            {label: '提前结清', value: '提前结清'}
        ],
        planPeriodOptions: [],  //还款期数
        staffOptions: [],
        uploadFileArray: [
            {key: '1', formLabel: '还款凭证', formName: 'repayVoucher', refName: '$RepayVoucher'},
            {key: '2', formLabel: '其他资料', formName: 'otherInfo', refName: '$OtherInfo'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (planPeriod, projectRepayment) => {
        let planPeriodOptions = [];
        for (let i = 0; i < Number(planPeriod); i++) {
            planPeriodOptions.push({value: i + 1, label: i + 1});
        }
        this.setState({planPeriodOptions});
        if (projectRepayment) {
            projectRepayment.repayTime = projectRepayment.repayTime ? moment(projectRepayment.repayTime, 'YYYY-MM-DD') : '';
            this.state.uploadFileArray.map(item => projectRepayment[`${item.formName}`] = this.initUploadFile(projectRepayment[`${item.formName}`], item.refName));
            this.formRef.current.setFieldsValue(projectRepayment);
            this.calAmount();
        }
    };
    initUploadFile = (file, formName) => {
        let fileList = [];
        if (file) {
            (file.split(',') || []).map(item => fileList.push({name: filterQueryString(item), url: item}));
            this[`${formName}`].initValues(fileList);
        }
        return fileList;
    };
    validatorNumber = (rule, value, callback, reg) => {
        reg = reg ? reg : /^([-+])?\d*(\.\d*)?$/;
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
    calAmount = () => {
        let allValues = this.formRef.current.getFieldsValue();
        //实还总额 = 还款本金 + 还款利息 + 还款服务费
        let totalAmount = new Big(allValues.principal || 0).plus(new Big(allValues.interest || 0)).plus(new Big(allValues.managementAmount || 0));
        //剩余金额 = 打款金额 - 实还总额
        let remainPrincipal = new Big(allValues.repayTotalAmount || 0).minus(new Big(totalAmount || 0));
        this.formRef.current.setFieldsValue({
            totalAmount: Number(totalAmount).toFixed(2),
            remainPrincipal: Number(remainPrincipal).toFixed(2)
        });
    };
    selectSearch = (value) => {
        if (value) {
            clearTimeout(timer);
            timer = setTimeout(() => {
                this.getStaffOptions(value);
            }, 500);
        } else {
            this.setState({staffOptions: []});
            this.formRef.current.setFieldsValue({
                repayOperatorId: '',
                repayOperatorName: ''
            });
        }
    };
    selectChange = (value, option) => {
        option = option.info;
        if (value) {
            this.formRef.current.setFieldsValue({
                repayOperatorId: option.id,
                repayOperatorName: option.name
            });
        }
    };
    getStaffOptions = (value) => {
        return API.POST('/common/sys/v1/operator/list', {nameOrPhoneNum: value, pageNum: 1, pageSize: 10}).then(res => {
            if (res.code === '000000') {
                let options = [];
                let data = res.data || {};
                (data.list || []).forEach((item) => {
                    options.push({
                        label: item.name,
                        value: item.id,
                        info: item
                    });
                });
                this.setState({staffOptions: options});
            } else {
                this.setState({staffOptions: []});
                message.error(res.msg);
            }
        });
    };
    uploadCallBack = (fileList, formName) => {
        this.formRef.current.setFieldsValue({[formName]: fileList});
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle">还款信息</p>
                <Form ref={this.formRef} className="common_formStyle accountForm" labelWrap>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="还款类型：" name="repaymentMethod" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.repaymentMethodOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="还款期数：" name="planPeriod"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.planPeriodOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="打款金额：" name="repayTotalAmount"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" onChange={this.calAmount}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="还款本金：" name="principal"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" onChange={this.calAmount}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="还款利息：" name="interest"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" onChange={this.calAmount}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="还款服务费：" name="managementAmount"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" onChange={this.calAmount}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="实还总额：" name="totalAmount"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="剩余金额：" name="remainPrincipal"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="实际还款时间" name="repayTime" rules={[{required: true, message: '不能为空'}]}>
                                <DatePicker format="YYYY-MM-DD"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="还款责任人：" name="repayOperatorName"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <Select showSearch defaultActiveFirstOption={false}
                                        showArrow={false} filterOption={false}
                                        options={this.state.staffOptions}
                                        onSearch={this.selectSearch}
                                        onChange={this.selectChange}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 16}} lg={{span: 24}}>
                            <Form.Item label="备注：" name="remark">
                                <Input placeholder="请输入" style={{width: '100%'}}/>
                            </Form.Item>
                        </Col>
                    </Row>
                    <p className="fullScreenTitle">材料附件</p>
                    <Row>
                        {
                            this.state.uploadFileArray.map(item => (
                                <Col xl={{span: 8}} lg={{span: 12}} key={item.key}>
                                    <Form.Item label={item.formLabel} name={item.formName}>
                                        <UploadFile onRef={ref => this[`${item.refName}`] = ref}
                                                    maxCount={item.maxCount || 10}
                                                    uploadCallBack={fileList => {
                                                        this.uploadCallBack(fileList, item.formName);
                                                    }}/>
                                    </Form.Item>
                                </Col>
                            ))
                        }
                    </Row>
                    <Col span={24}>
                        <Form.Item label="申请说明：" name="processRemark" className="textareaForm marginC"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}/>
                        </Form.Item>
                    </Col>
                </Form>
            </div>
        );
    }
}

export default DisposalRepayForm;
