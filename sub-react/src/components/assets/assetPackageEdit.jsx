/* 资产包管理-新增/编辑 */
import React, {Component} from 'react';
import {message, Button, Form, Row, Col, Input, DatePicker, Select} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import moment from 'moment';
import Big from 'big.js';

let {Option} = Select;
let {TextArea} = Input;

let timer = null;

class AssetPackageEdit extends Component {
    editFormRef = React.createRef();
    preAcquisitionAmountUnitRef = React.createRef();
    preInvestmentAmountUnitRef = React.createRef();
    state = {
        record: {},
        modalType: 'add',
        assetsTypeOptions: [//业务类型
            {label: '配资业务', value: 'ALLOTMENT'},
            {label: '自营业务', value: 'SELF_SUPPORT'}
        ],
        acquisitionMethodOptions: [//收购方式
            {label: '协议转让', value: 'AGREEMENT_TRANS'},
            {label: '竞拍', value: 'AUCTION'},
            {label: '其他', value: 'OTHER'}
        ],
        preAcquisitionAmountUnit: 'YUAN',
        preInvestmentAmountUnit: 'YUAN',
        serviceRequired: false,
        customerOptions: [],
        serviceOptions: [],
        loading: false,
        preAcquisitionAmountAfter: '',
        preInvestmentAmountAfter: ''
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (modalType, record) => {
        this.setState({
            record: record || {},
            modalType: modalType
        }, () => {
            if (modalType === 'add') {
                this.initUint();
                return;
            }
            if(modalType === 'update') {
                delete record.id;
            }
            if (modalType === 'update' || record.operationType === 'UPDATE') {
                record.acquisitionDate = record.acquisitionDate && moment(record.acquisitionDate, 'YYYY-MM-DD');
            }
            this.setState({
                preAcquisitionAmountUnit: record.preAcquisitionAmountUnit,
                preInvestmentAmountUnit: record.preInvestmentAmountUnit
            }, () => {
                this.initUint();
            });
            this.editFormRef.current.setFieldsValue(record);
        });
    };
    initUint = () => {
        let preAcquisitionAmountAfter = (
            <Select defaultValue={this.state.preAcquisitionAmountUnit} className="select-after"
                    onChange={value => this.unitChange(value, 'preAcquisitionAmount')}
                    ref={this.preAcquisitionAmountUnitRef}>
                <Option value="YUAN">元</Option>
                <Option value="TEN_THOUSAND_YUAN">万元</Option>
            </Select>
        );
        let preInvestmentAmountAfter = (
            <Select defaultValue={this.state.preInvestmentAmountUnit} className="select-after"
                    onChange={value => this.unitChange(value, 'preInvestmentAmount')}
                    ref={this.preInvestmentAmountUnitRef}>
                <Option value="YUAN">元</Option>
                <Option value="TEN_THOUSAND_YUAN">万元</Option>
            </Select>
        );
        this.setState({
            preAcquisitionAmountAfter: preAcquisitionAmountAfter,
            preInvestmentAmountAfter: preInvestmentAmountAfter
        });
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
            if (rule.field !== 'investmentProportion') {
                this.onValuesChange();
            }
        } else {
            callback('仅支持数字格式');
        }
    };
    assetsTypeChange = (value) => {
        this.setState({serviceRequired: value === 'SELF_SUPPORT'});
    };
    onValuesChange = () => {
        let allValues = this.editFormRef.current.getFieldsValue();
        if (allValues.preInvestmentAmount && allValues.preAcquisitionAmount && allValues.preAcquisitionAmount !== 0) {
            let preAcquisitionAmount = this.state.preAcquisitionAmountUnit === 'TEN_THOUSAND_YUAN' ? allValues.preAcquisitionAmount * 10000 : allValues.preAcquisitionAmount;
            let preInvestmentAmount = this.state.preInvestmentAmountUnit === 'TEN_THOUSAND_YUAN' ? allValues.preInvestmentAmount * 10000 : allValues.preInvestmentAmount;
            // 投资比例 = 我司预计投资金额÷收购金额
            let investmentProportion = new Big(preInvestmentAmount || 0).div(new Big(preAcquisitionAmount)) * 100;
            this.editFormRef.current.setFieldsValue({investmentProportion: Number(investmentProportion).toFixed(2)});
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
            type: '',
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
    selectChange = (value, option, type) => {
        option = option.info;
        if (value) {
            if (type === 'previousCustomerName') {
                this.editFormRef.current.setFieldsValue({
                    previousCustomerNo: option.customerNo,
                    previousCustomerName: option.name
                });
            } else if (type === 'serviceProvider') {
                this.editFormRef.current.setFieldsValue({
                    serviceProvider: option.customerNo,
                    serviceProviderName: option.name
                });
            }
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
        params.preAcquisitionAmountUnit = this.state.preAcquisitionAmountUnit;
        params.preInvestmentAmountUnit = this.state.preInvestmentAmountUnit;
        if (this.state.modalType === 'update' || params.operationType === 'UPDATE') {
            params.operationType = 'UPDATE';
            params.acquisitionDate = params.acquisitionDate ? moment(params.acquisitionDate).format('YYYY-MM-DD') : '';
        } else {
            params.operationType = 'ADD';
        }
        let url = '';
        if (type === "save") {
            url = `/${API.ApiPath}/v1/assets/apply/save`;
        } else {
            url = `/${API.ApiPath}/v1/assets/apply/submit`;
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
        this.setState({[`${type}Unit`]: value}, () => {
            this.onValuesChange();
        });
        this[`${type}UnitRef`].current.blur();
    };

    render() {
        return (
            <div className="fullScreenModal">
                <p className="fullScreenTitle">资产包信息</p>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        {
                            this.state.modalType !== 'add' &&
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="资产包编号：" name="assetsNo" rules={[{required: true, message: '不能为空'}]}>
                                    <Input placeholder="请输入" disabled/>
                                </Form.Item>
                            </Col>
                        }
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="资产包名称：" name="assetsName" rules={[{required: true, message: '不能为空'}]}>
                                <Input placeholder="请输入" disabled={this.state.modalType === 'update'}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="户数：" name="householdsNum" rules={[{required: true, message: '不能为空'}]}>
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="主要所在地：" name="address">
                                <Input placeholder="请输入,多个所在地用,分开"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="前手：" name="previousCustomerName"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <Select showSearch defaultActiveFirstOption={false}
                                        showArrow={false} filterOption={false}
                                        options={this.state.customerOptions}
                                        onSearch={value => this.selectSearch(value, 'customerOptions')}
                                        onChange={(value, option) => this.selectChange(value, option, 'previousCustomerName')}
                                        notFoundContent={null}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="业务类型：" name="type" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.assetsTypeOptions}
                                        onChange={this.assetsTypeChange}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="收购方式：" name="acquisitionMethod">
                                <Select options={this.state.acquisitionMethodOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}} className="addonAfter">
                            <Form.Item label="预收购金额：" name="preAcquisitionAmount"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" addonAfter={this.state.preAcquisitionAmountAfter}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}} className="addonAfter">
                            <Form.Item label="我司预投资金额：" name="preInvestmentAmount"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" addonAfter={this.state.preInvestmentAmountAfter}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="投资比例：" name="investmentProportion"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="%" disabled/>
                            </Form.Item>
                        </Col>
                        {
                            (this.state.modalType === 'update' || this.state.record.operationType === 'UPDATE') &&
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="收购日期" name="acquisitionDate">
                                    <DatePicker format="YYYY-MM-DD"/>
                                </Form.Item>
                            </Col>
                        }
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="服务商：" name="serviceProviderName"
                                       rules={[{required: this.state.serviceRequired, message: '不能为空'}]}>
                                <Select showSearch defaultActiveFirstOption={false}
                                        showArrow={false} filterOption={false}
                                        options={this.state.serviceOptions}
                                        onSearch={value => this.selectSearch(value, 'serviceOptions')}
                                        onChange={(value, option) => this.selectChange(value, option, 'serviceProvider')}
                                        notFoundContent={null}/>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item label="申请说明：" name="applyRemark" className="textareaForm marginC"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}
                                          showCount/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                <div className="FuscreenFooter">
                    <Button className="defaultBtn" onClick={() => this.props.goBack()}>取消</Button>
                    {
                        this.state.modalType !== 'update' &&
                        <Button className="defaultBtn" loading={this.state.loading}
                                onClick={() => this.submitApply('save')}>保存</Button>
                    }
                    <Button className="goldBtn" loading={this.state.loading}
                            onClick={() => this.submitApply('submit')}>提交</Button>
                </div>
            </div>
        );
    }
}

export default AssetPackageEdit;
