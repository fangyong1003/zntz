/* 资产包管理-新增/编辑 */
import React, {Component} from 'react';
import {message, Button, Modal, Form, Row, Col, AutoComplete, Input, DatePicker, Card, Select, Spin, Table} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import moment from 'moment';
import Big from 'big.js';

let {Option} = Select;
let {TextArea} = Input;

let serviceTimer = null;

class AssetPackageEdit extends Component {
    editFormRef = React.createRef();
    amountUnitRef = React.createRef();
    investmentAmountUnitRef = React.createRef();
    state = {
        record: {},
        modalType: 'add',
        businessTypeOptions: [//业务类型
            {label: '配资业务', value: '配资业务'},
            {label: '自营业务', value: '自营业务'}
        ],
        purchasesTypeOptions: [//收购方式
            {label: '协议转让', value: '协议转让'},
            {label: '竞拍', value: '竞拍'},
            {label: '其他', value: '其他'}
        ],
        amountUnit: '元',
        investmentAmountUnit: '元',
        serviceRequired: false,
        customerOptions: [],
        loading: false,
        amountUnitAfter: '',
        investmentAmountAfter: ''
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
        let amountUnitAfter = (
            <Select defaultValue={this.state.amountUnit} className="select-after"
                    onChange={value => this.unitChange(value, 'amount')} ref={this.amountUnitRef}>
                <Option value="元">元</Option>
                <Option value="万元">万元</Option>
            </Select>
        );
        let investmentAmountAfter = (
            <Select defaultValue={this.state.investmentAmountUnit} className="select-after"
                    onChange={value => this.unitChange(value, 'investmentAmount')} ref={this.investmentAmountUnitRef}>
                <Option value="元">元</Option>
                <Option value="万元">万元</Option>
            </Select>
        );
        this.setState({amountUnitAfter: amountUnitAfter, investmentAmountAfter: investmentAmountAfter});
    }

    init = (modalType, record) => {
        this.setState({
            record: record || {},
            modalType: modalType
        }, modalType !== 'add' ? () => {
            if (this.state.modalType === 'change') {
                record.establishTime = record.establishTime && moment(record.establishTime, 'YYYY-MM-DD');
            }
            this.setState({amountUnit: record.amountUnit, investmentAmountUnit: record.investmentAmountUnit});
            this.editFormRef.current.setFieldsValue(record);
        } : null);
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
    businessTypeChange = (value) => {
        this.setState({serviceRequired: value === '自营业务'});
    };
    onValuesChange = (changedValues, allValues) => {
        if (allValues.investmentAmount && allValues.amount && allValues.amount !== 0) {
            let amount = this.state.amountUnit === '万元' ? allValues.amount * 10000 : allValues.amount;
            let investmentAmount = this.state.investmentAmountUnit === '万元' ? allValues.investmentAmount * 10000 : allValues.investmentAmount;
            let ratio = new Big(investmentAmount).div(new Big(amount)) * 100;
            this.editFormRef.current.setFieldsValue({ratio: Number(ratio).toFixed(2)});
        }
        console.log(0.3-0.2)
        console.log(new Big(0.3).plus(new Big(0.2)))
        console.log(changedValues, allValues);
    };
    serviceSearch = (value) => {
        if (value) {
            clearTimeout(serviceTimer);
            serviceTimer = setTimeout(async () => {
                this.getCustomerOption(value);
            }, 500);
        } else {
            this.setState({customerOptions: []});
        }
    };
    getCustomerOption = (value) => {
        return API.POST(`/${API.ApiPath}/v1/customer/list`, {
            searchName: value,
            type: '',
            pageNum: 1,
            pageSize: 10
        }).then((res) => {
            if (res.code === '000000') {
                let customerOptions = [];
                let data = res.data || {};
                (data.listSearchDTOList || []).forEach((item) => {
                    customerOptions.push({
                        label: item.name,
                        value: item.customerNo,
                        info: item
                    });
                });
                this.setState({customerOptions: customerOptions});
            } else {
                this.setState({customerOptions: []});
                message.error(res.msg);
            }
        });
    };
    serviceChange = (value, option) => {
        if (!value) {
            this.editFormRef.current.setFieldsValue({
                customerNo: option.customerNo,
                service: option.name
            });
        }
    };
    submitApply = async (type) => {
        if (type === "save") {
            this.setState({loading: true});
            this.submit(type, this.editFormRef.current.getFieldsValue(true));
        } else {
            try {
                await this.editFormRef.current.validateFields();
                this.setState({loading: true});
                this.submit(type, this.editFormRef.current.getFieldsValue(true));
            } catch (e) {
                console.log(e);
            }
        }
    };
    submit = (type, values) => {
        let params = JSON.parse(JSON.stringify(values));
        params.amountUnit = this.state.amountUnit;
        params.investmentAmountUnit = this.state.investmentAmountUnit;
        if (this.state.modalType === 'change') {
            params.establishTime = params.establishTime ? moment(params.establishTime).format('YYYY-MM-DD') : '';
        }

        let url = '';
        if (type === "save") {
            url = `/${API.ApiPath}/v1/customer/add`;
        } else {
            url = `/${API.ApiPath}/v1/customer/edit`;
        }
        API.POST(url, params).then((res) => {
            this.setState({loading: false});
            if (res.code === '000000') {
                this.props.goBack(true);
            } else {
                message.error(res.msg);
            }
        });
    };
    unitChange = (value, type) => {
        this.setState({[`${type}Unit`]: value});
        this[`${type}UnitRef`].current.blur();
    };

    render() {
        return (
            <div className="fullScreenModal">
                <p className="fullScreenTitle">资产包信息</p>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle"
                      onValuesChange={this.onValuesChange} labelCol={{flex: '140px'}}>
                    <Row>
                        {
                            this.state.modalType !== 'add' &&
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="资产包编号：" name="packageNo">
                                    <Input placeholder="请输入" disabled/>
                                </Form.Item>
                            </Col>
                        }
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="资产包名称：" name="packageName" rules={[{required: true, message: '不能为空'}]}>
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="户数：" name="packageName" rules={[{required: true, message: '不能为空'}]}>
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="主要所在地：" name="packageName">
                                <Input placeholder="请输入,多个所在地用,分开"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="前手：" name="packageName" rules={[{required: true, message: '不能为空'}]}>
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="业务类型：" name="businessType" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.businessTypeOptions}
                                        onChange={this.businessTypeChange}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="收购方式：" name="purchasesType">
                                <Select options={this.state.purchasesTypeOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}} className="addonAfter">
                            <Form.Item label="预收购金额：" name="amount"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" addonAfter={this.state.amountUnitAfter}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}} className="addonAfter">
                            <Form.Item label="我司预投资金额：" name="investmentAmount"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" addonAfter={this.state.investmentAmountAfter}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="投资比例：" name="ratio"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="%" disabled/>
                            </Form.Item>
                        </Col>
                        {
                            this.state.modalType === 'change' &&
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="收购日期" name="establishTime">
                                    <DatePicker format="YYYY-MM-DD"/>
                                </Form.Item>
                            </Col>
                        }
                        <Col span={24}>
                            <Form.Item label="服务商：" name="service" className="multipleSelect"
                                       rules={[{required: this.state.serviceRequired, message: '不能为空'}]}>
                                <Select showSearch defaultActiveFirstOption={false}
                                        showArrow={false} filterOption={false}
                                        options={this.state.customerOptions}
                                        onSearch={this.serviceSearch}
                                        onChange={this.serviceChange}
                                        notFoundContent={null}
                                        mode="multiple"/>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item label="申请说明：" name="remarks" className="textareaForm marginC"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}
                                          showCount/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                <div className="FuscreenFooter">
                    <Button className="defaultBtn" onClick={this.props.goBack}>取消</Button>
                    <Button className="defaultBtn" loading={this.state.loading}
                            onClick={() => this.submitApply('save')}>保存</Button>
                    <Button className="goldBtn" loading={this.state.loading}
                            onClick={() => this.submitApply('submit')}>提交</Button>
                </div>
            </div>
        );
    }
}

export default AssetPackageEdit;
