/* 单户债权管理-转让-债权转让信息 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker, Select, message} from 'antd';
import '@/assets/css/public.scss';
import moment from "moment";
import * as API from '@/api/index';

let {Option} = Select;
let {TextArea} = Input;
let timer = null;

class AssigneeCustomerForm extends Component {
    editFormRef = React.createRef();
    preTransAmountUnitRef = React.createRef();
    state = {
        paymentMethodOptions: [//付款方式
            {label: '一次性付清', value: '一次性付清'},
            {label: '分期付款', value: '分期付款'}
        ],
        preTransAmountUnit: 'YUAN',
        preTransAmountAfter: '',
        customerOptions: []
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        record.preTransDate = record.preTransDate && moment(record.preTransDate, 'YYYY-MM-DD');
        record.preTransBaseDate = record.preTransBaseDate && moment(record.preTransBaseDate, 'YYYY-MM-DD');
        let assigneeCustomerData = record.assigneeCustomerData || {};
        delete assigneeCustomerData.id;
        let params = {
            ...assigneeCustomerData,
            customerCertType: '社会信用代码',
            preTransDate: record.preTransDate,
            paymentMethod: record.paymentMethod,
            preTransBaseDate: record.preTransBaseDate,
            preTransAmount: record.preTransAmount,
            repayPlanRemark: record.repayPlanRemark
        };
        this.editFormRef.current.setFieldsValue(params);
        this.setState({preTransAmountUnit: record.preTransAmountUnit}, () => {
            this.initUint();
        });
    };
    initUint = () => {
        let preTransAmountAfter = (
            <Select defaultValue={this.state.preTransAmountUnit} className="select-after"
                    onChange={value => this.unitChange(value, 'preTransAmount')}
                    ref={this.preTransAmountUnitRef}>
                <Option value="YUAN">元</Option>
                <Option value="TEN_THOUSAND_YUAN">万元</Option>
            </Select>
        );
        this.setState({preTransAmountAfter: preTransAmountAfter});
    };
    unitChange = (value, type) => {
        this.setState({[`${type}Unit`]: value});
        this[`${type}UnitRef`].current.blur();
    };
    getFormValue = () => {
        let values = Object.assign({}, this.editFormRef.current.getFieldsValue(true));
        values.preTransDate = values.preTransDate && moment(values.preTransDate).format('YYYY-MM-DD');
        values.preTransBaseDate = values.preTransBaseDate && moment(values.preTransBaseDate).format('YYYY-MM-DD');
        values.preTransAmountUnit = this.state.preTransAmountUnit;
        return values;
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
    selectSearch = (value, type) => {
        if (value) {
            clearTimeout(timer);
            timer = setTimeout(async () => {
                this.getOptions(value, type);
            }, 500);
        } else {
            this.setState({[`${type}`]: []});
        }
    };
    getOptions = (value, type) => {
        return API.POST(`/${API.ApiPath}/v1/customer/list`, {
            searchName: value,
            type: 'COMPANY',
            pageNum: 1,
            pageSize: 10
        }).then((res) => {
            if (res.code === '000000') {
                let options = [];
                let data = res.data || {};
                (data.listSearchDTOList || []).forEach((item) => {
                    options.push({
                        label: item.name,
                        value: item.customerNo,
                        info: item
                    });
                });
                this.setState({[`${type}`]: options});
            } else {
                this.setState({[`${type}`]: []});
                message.error(res.msg);
            }
        });
    };
    selectChange = (value, option) => {
        option = option.info;
        if (value) {
            this.editFormRef.current.setFieldsValue({
                customerNo: option.customerNo,
                customerName: option.name,
                customerCertType: '社会信用代码'
            });
            this.getCustomerDetail(option.customerNo);
        }
    };
    getCustomerDetail = (customerNo) => {
        API.GET(`/${API.ApiPath}/v1/customer/view`, {customerNo: customerNo}).then((res) => {
            if (res.code === '000000') {
                let data = res.data || {};
                this.editFormRef.current.setFieldsValue({
                    customerCertNumber: data.certNumber,
                    legalCustomerName: data.legalName,
                    legalCustomerCertNumber: data.legalIdNo,
                    actualCustomerName: data.actualName,
                    actualCustomerCertNumber: data.actualIdNo
                });
            } else {
                message.error(res.msg);
            }
        });
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>债权转让信息</p>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="受让人名称：" name="customerName"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <Select showSearch defaultActiveFirstOption={false}
                                        showArrow={false} filterOption={false}
                                        options={this.state.customerOptions}
                                        onSearch={value => this.selectSearch(value, 'customerOptions')}
                                        onChange={this.selectChange}
                                        notFoundContent={null}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="证件类型：" name="customerCertType">
                                <Input placeholder="" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="证件号：" name="customerCertNumber">
                                <Input placeholder="" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="法人代表：" name="legalCustomerName">
                                <Input placeholder="" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="法人代表人证件号：" name="legalCustomerCertNumber">
                                <Input placeholder="" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="实际控制人：" name="actualCustomerName">
                                <Input placeholder="" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="实际控制人证件号：" name="actualCustomerCertNumber">
                                <Input placeholder="" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="拟转让日期" name="preTransDate" rules={[{required: true, message: '不能为空'}]}>
                                <DatePicker format="YYYY-MM-DD"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="付款方式：" name="paymentMethod" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.paymentMethodOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="拟转让基准日" name="preTransBaseDate"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <DatePicker format="YYYY-MM-DD"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}} className="addonAfter">
                            <Form.Item label="拟转让价格：" name="preTransAmount"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" addonAfter={this.state.preTransAmountAfter}/>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item label="分期还款计划：" name="repayPlanRemark" className="textareaForm marginC">
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </div>
        );
    }
}

export default AssigneeCustomerForm;
