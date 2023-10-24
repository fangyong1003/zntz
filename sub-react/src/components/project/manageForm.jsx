/* 项目申请-通道/管理业务-新增/编辑/信息变更 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, Select, message} from 'antd';
import '@/assets/css/public.scss';
import * as API from '@/api/index';
import UploadFile from "@/components/common/uploadFile";
import {filterQueryString} from '@public/';

let {Option} = Select;
let {TextArea} = Input;
let timer = null;

class ManageForm extends Component {
    contractTermUnitRef = React.createRef();
    manageFeeUnitRef = React.createRef();
    state = {
        paymentMethodOptions: [//付款方式
            {label: '一次性付款', value: '一次性付款'},
            {label: '分期付款', value: '分期付款'}
        ],
        creditMethodOptions: [//增信措施
            {label: '100%保证金', value: '100%保证金'},
            {label: 'AAA评级金融机构信用保证', value: 'AAA评级金融机构信用保证'},
            {label: '其他', value: '其他'},
            {label: ' 无', value: ' 无'}
        ],
        customerOptions: [],
        contractTermUnit: '年',
        contractTermAfter: '',
        manageFeeUnit: '元',
        manageFeeAfter: '',
        uploadFileArray: [
            {key: '1', formLabel: '尽调报告', formName: 'dueDiligenceReport', refName: '$DueDiligenceReport'},
            {
                key: '2',
                formLabel: '项目资料',
                formName: 'projectMaterialReport',
                refName: '$ProjectMaterialReport',
                tip: '合作方营业执照、公司章程、法定代表人证件、实际控制人证件等'
            },
            {key: '3', formLabel: '其他资料', formName: 'otherReport', refName: '$OtherReport'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    initUint = () => {
        let contractTermAfter = (
            <Select defaultValue={this.state.contractTermUnit} className="select-after"
                    onChange={value => this.unitChange(value, 'contractTerm')}
                    ref={this.contractTermUnitRef}>
                <Option value="年">年</Option>
                <Option value="月">月</Option>
                <Option value="日">日</Option>
            </Select>
        );
        let manageFeeAfter = (
            <Select defaultValue={this.state.manageFeeUnit} className="select-after"
                    onChange={value => this.unitChange(value, 'manageFee')}
                    ref={this.manageFeeUnitRef}>
                <Option value="元">元</Option>
                <Option value="%/年">%/年</Option>
                <Option value="%/月">%/月</Option>
            </Select>
        );
        this.setState({contractTermAfter, manageFeeAfter});
    };
    unitChange = (value, type) => {
        this.setState({[`${type}Unit`]: value});
        this[`${type}UnitRef`].current.blur();
    };
    init = (detail) => {
        let {projectBaseDTO = {}, projectManageDetailsDTO = {}, projectFinancingDTO = {}} = detail;
        let projectBase = {
            assetsNo: projectManageDetailsDTO.assetsNo,
            assetsName: projectManageDetailsDTO.assetsName,
            purpose: projectManageDetailsDTO.purpose
        };
        //后手基本信息
        let projectFinancing = {
            financingCustomerNo: projectFinancingDTO.financingCustomerNo,
            financingCustomerName: projectFinancingDTO.financingCustomerName,
            financingCustomerType: projectFinancingDTO.financingCustomerType,
            financingCustomerIdNo: projectFinancingDTO.financingCustomerIdNo,
            financingLegalName: projectFinancingDTO.legalCustomerName,
            financingLegalIdNo: projectFinancingDTO.legalCustomerIdNo,
            financingActualName: projectFinancingDTO.controlCustomerName,
            financingActualIdNo: projectFinancingDTO.controlCustomerIdNo
        };
        //交易信息
        let projectManage = {
            amount: projectBaseDTO.amount,
            contractTerm: projectManageDetailsDTO.contractTerm,
            manageFee: projectManageDetailsDTO.manageFee,
            paymentMethod: projectManageDetailsDTO.paymentMethod,
            creditMethod: projectManageDetailsDTO.creditMethod
        };
        //材料附件
        let materials = {
            dueDiligenceReport: projectBaseDTO.dueDiligenceReport,
            projectMaterialReport: projectBaseDTO.projectMaterialReport,
            otherReport: projectBaseDTO.otherReport
        };
        this.state.uploadFileArray.map(item => materials[item.formName] = this.initUploadFile(materials[item.formName], item.refName));
        //申请信息
        let projectApply = {
            exitMethod: projectManageDetailsDTO.exitMethod,
            specialRemark: projectBaseDTO.specialRemark,
            processRemark: projectBaseDTO.processRemark
        };
        let params = {...projectBase, ...projectFinancing, ...projectManage, ...materials, ...projectApply};
        this.props.setFieldsValue(params);
        this.setState({
            contractTermUnit: projectManageDetailsDTO.contractTermUnit,
            manageFeeUnit: projectManageDetailsDTO.manageFeeUnit
        }, () => {
            this.initUint();
        });
    };
    getFormValue = (values) => {
        let projectBaseForm = {
            financingCustomerNo: values.financingCustomerNo,
            financingCustomerName: values.financingCustomerName,
            financingCustomerType: values.financingCustomerType,
            amount: values.amount,
            dueDiligenceReport: this.formatUploadFile(values.dueDiligenceReport),
            projectMaterialReport: this.formatUploadFile(values.projectMaterialReport),
            otherReport: this.formatUploadFile(values.otherReport)
        };
        let projectForm = {
            contractTerm: values.contractTerm,
            manageFee: values.manageFee,
            paymentMethod: values.paymentMethod,
            creditMethod: values.creditMethod,
            exitMethod: values.exitMethod,
            contractTermUnit: this.state.contractTermUnit,
            manageFeeUnit: this.state.manageFeeUnit
        };
        return {projectBaseForm, projectForm};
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
    selectSearch = (value, type) => {
        if (value) {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (type === 'customer') {
                    this.getCustomerOptions(value, type);
                }
            }, 500);
        } else {
            this.setState({[`${type}Options`]: []});
            if (type === 'customer') {
                let params = {
                    financingCustomerNo: '',
                    financingCustomerName: '',
                    financingCustomerType: '',
                    financingCustomerIdNo: '',
                    financingLegalName: '',
                    financingLegalIdNo: '',
                    financingActualName: '',
                    financingActualIdNo: ''
                };
                this.props.setFieldsValue(params);
            }
        }
    };
    selectChange = (value, option, type) => {
        option = option.info;
        if (value) {
            if (type === 'customer') {
                this.props.setFieldsValue({
                    financingCustomerNo: option.customerNo,
                    financingCustomerName: option.name,
                    financingCustomerType: this.formatCustomerType(option.type),
                    financingCustomerIdNo: option.certNumber,
                    financingLegalName: option.legalName,
                    financingLegalIdNo: option.legalIdNo,
                    financingActualName: option.actualName,
                    financingActualIdNo: option.actualIdNo
                });
            }
        }
    };
    getCustomerOptions = (value, type) => {
        return API.GET(`/${API.ApiPath}/v1/project/allotment/customer/list`, {name: value}).then((res) => {
            if (res.code === '000000') {
                let options = [];
                let data = res.data || [];
                data.forEach((item) => {
                    options.push({
                        label: item.name,
                        value: item.customerNo,
                        info: item
                    });
                });
                this.setState({[`${type}Options`]: options});
            } else {
                this.setState({[`${type}Options`]: []});
                message.error(res.msg);
            }
        });
    };
    uploadCallBack = (fileList, formName) => {
        this.props.setFieldsValue({[formName]: fileList});
    };
    initUploadFile = (file, formName) => {
        let fileList = [];
        if (file) {
            (file.split(',') || []).map(item => fileList.push({name: filterQueryString(item), url: item}));
            this[`${formName}`].initValues(fileList);
        }
        return fileList;
    };
    formatUploadFile = (file) => {
        if (file) {
            let filePath = [];
            file.map((item) => filePath.push(item.url));
            file = filePath.join(',');
        }
        return file;
    };
    formatCustomerType = (customerType) => {
        return customerType === 'PERSON' ? '身份证' : '营业执照';
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle">后手基本信息</p>
                <Row>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="后手名称：" name="financingCustomerName"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <Select showSearch defaultActiveFirstOption={false}
                                    showArrow={false} filterOption={false}
                                    options={this.state.customerOptions}
                                    onSearch={value => this.selectSearch(value, 'customer')}
                                    onChange={(value, option) => this.selectChange(value, option, 'customer')}/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="后手证件类型：" name="financingCustomerType">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="后手证件号：" name="financingCustomerIdNo">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="法定代表人：" name="financingLegalName">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="法定代表人证件号：" name="financingLegalIdNo">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="实际控制人：" name="financingActualName">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="实际控制人证件号：" name="financingActualIdNo">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                </Row>
                <p className="fullScreenTitle">交易信息</p>
                <Row>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="合同金额：" name="amount"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}} className="addonAfter">
                        <Form.Item label="合同期限：" name="contractTerm"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" addonAfter={this.state.contractTermAfter}/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}} className="addonAfter">
                        <Form.Item label="通道费：" name="manageFee"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" addonAfter={this.state.manageFeeAfter}/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="付款方式：" name="paymentMethod" rules={[{required: true, message: '不能为空'}]}>
                            <Select options={this.state.paymentMethodOptions}/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="增信措施：" name="creditMethod"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <Select options={this.state.creditMethodOptions}/>
                        </Form.Item>
                    </Col>
                </Row>
                <p className="fullScreenTitle">材料附件</p>
                <Row>
                    {
                        this.state.uploadFileArray.map(item => (
                            <Col xl={{span: 8}} lg={{span: 12}} key={item.key}>
                                <Form.Item label={item.formLabel}
                                           name={item.formName}>
                                    <UploadFile onRef={ref => this[`${item.refName}`] = ref}
                                                maxCount={item.maxCount || 10}
                                                remark={item.tip}
                                                uploadCallBack={fileList => {
                                                    this.uploadCallBack(fileList, item.formName);
                                                }}/>
                                </Form.Item>
                            </Col>
                        ))
                    }
                </Row>
                <p className="fullScreenTitle">申请信息</p>
                <Col span={24}>
                    <Form.Item label="退出方案：" name="exitMethod" className="textareaForm marginC"
                               rules={[{required: true, message: '不能为空'}]}>
                        <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000} showCount/>
                    </Form.Item>
                </Col>
            </div>
        );
    }
}

export default ManageForm;
