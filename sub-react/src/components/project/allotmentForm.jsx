/* 项目申请-配资类-新增/编辑/信息变更 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker, Select, message} from 'antd';
import '@/assets/css/public.scss';
import moment from "moment";
import * as API from '@/api/index';
import UploadFile from "@/components/common/uploadFile";
import Big from "big.js";
import {filterQueryString} from '@public/';

let {Option} = Select;
let {TextArea} = Input;
let timer = null;

class AllotmentForm extends Component {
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
        customerOptions: [],
        serviceFeeRateUnit: '%/月',
        serviceFeeRateAfter: '',
        uploadFileArray: [
            {key: '1', formLabel: '尽调报告', formName: 'dueDiligenceReport', refName: '$DueDiligenceReport'},
            {key: '2', formLabel: '项目资料', formName: 'projectMaterialReport', refName: '$ProjectMaterialReport'},
            {key: '3', formLabel: '补充资料', formName: 'supplementInfo', refName: '$SupplementInfo'},
            {
                key: '4',
                formLabel: '配置人资料',
                formName: 'configInfo',
                refName: '$ConfigInfo',
                tip: '上传营业执照、公司章程、资质证书、近两年及最新一期审计报告或财务报表、法定代表人证件、实际控制人证件等'
            },
            {key: '5', formLabel: '债权持有人资料', formName: 'debtOwnerInfo', refName: '$DebtOwnerInfo'},
            {key: '6', formLabel: '其他资料', formName: 'otherReport', refName: '$OtherReport'}
        ]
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

    unitChange = (value, type) => {
        this.setState({[`${type}Unit`]: value});
        this[`${type}UnitRef`].current.blur();
    };
    init = (detail) => {
        let {projectBaseDTO, projectAllotmentDetailsDTO, projectFinancingDTO} = detail;
        let projectBase = {
            assetsNo: projectAllotmentDetailsDTO.assetsNo,
            assetsName: projectAllotmentDetailsDTO.assetsName,
            purpose: projectAllotmentDetailsDTO.purpose
        };
        //配资人基本信息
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
        let allotmentRate = new Big(projectAllotmentDetailsDTO.allotmentAmount || 0).div(new Big(projectBaseDTO.amount)) * 100;
        let projectAllotment = {
            amount: projectBaseDTO.amount,
            firstAmount: projectAllotmentDetailsDTO.firstAmount,
            allotmentAmount: projectAllotmentDetailsDTO.allotmentAmount,
            allotmentRate: Number(allotmentRate).toFixed(2),
            allotmentTerm: projectAllotmentDetailsDTO.allotmentTerm,
            prepaymentTerm: projectAllotmentDetailsDTO.prepaymentTerm,
            rate: projectAllotmentDetailsDTO.rate,
            rateYearDays: projectAllotmentDetailsDTO.rateYearDays,
            repaymentMethod: projectAllotmentDetailsDTO.repaymentMethod,
            serviceFeeType: projectAllotmentDetailsDTO.serviceFeeType,
            serviceFeeRate: projectAllotmentDetailsDTO.serviceFeeRate,
            serviceFeeRemark: projectAllotmentDetailsDTO.serviceFeeRemark,
            serviceFeePaymentMethod: projectAllotmentDetailsDTO.serviceFeePaymentMethod,
            transModel: projectAllotmentDetailsDTO.transModel,
            debtTransNum: projectAllotmentDetailsDTO.debtTransNum,
            proTransDate: projectAllotmentDetailsDTO.proTransDate ? moment(projectAllotmentDetailsDTO.proTransDate, 'YYYY-MM-DD') : ''
        };
        //材料附件
        let materials = {
            dueDiligenceReport: projectBaseDTO.dueDiligenceReport,
            projectMaterialReport: projectBaseDTO.projectMaterialReport,
            otherReport: projectBaseDTO.otherReport,
            supplementInfo: projectAllotmentDetailsDTO.supplementInfo,
            configInfo: projectAllotmentDetailsDTO.configInfo,
            debtOwnerInfo: projectAllotmentDetailsDTO.debtOwnerInfo
        };
        this.state.uploadFileArray.map(item => materials[item.formName] = this.initUploadFile(materials[item.formName], item.refName));
        console.log(materials);
        //申请信息
        let projectApply = {
            creditMethod: projectAllotmentDetailsDTO.creditMethod,
            exitMethod: projectAllotmentDetailsDTO.exitMethod,
            specialRemark: projectBaseDTO.specialRemark,
            processRemark: projectBaseDTO.processRemark
        };
        let params = {...projectBase, ...projectFinancing, ...projectAllotment, ...materials, ...projectApply};
        this.props.setFieldsValue(params);
        this.setState({serviceFeeRateUnit: projectAllotmentDetailsDTO.serviceFeeRateUnit});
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
            firstAmount: values.firstAmount,
            allotmentAmount: values.allotmentAmount,
            allotmentTerm: values.allotmentTerm,
            prepaymentTerm: values.prepaymentTerm,
            rate: values.rate,
            rateYearDays: values.rateYearDays,
            repaymentMethod: values.repaymentMethod,
            serviceFeeType: values.serviceFeeType,
            serviceFeeRate: values.serviceFeeRate,
            serviceFeeRemark: values.serviceFeeRemark,
            serviceFeePaymentMethod: values.serviceFeePaymentMethod,
            transModel: values.transModel,
            debtTransNum: values.debtTransNum,
            proTransDate: values.proTransDate ? moment(values.proTransDate).format('YYYY-MM-DD') : '',
            supplementInfo: this.formatUploadFile(values.supplementInfo),
            configInfo: this.formatUploadFile(values.configInfo),
            debtOwnerInfo: this.formatUploadFile(values.debtOwnerInfo),
            creditMethod: values.creditMethod,
            exitMethod: values.exitMethod,
            serviceFeeRateUnit: this.state.serviceFeeRateUnit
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
                    financingCustomerType: option.type,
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
                message.error(res.msg, 5);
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
    calRate = () => {
        let allValues = this.props.getFieldsValue();
        if (allValues.allotmentAmount && allValues.amount && allValues.amount !== 0) {
            // 配置比例 = 配资金额÷交易金额*100
            let allotmentRate = new Big(allValues.allotmentAmount || 0).div(new Big(allValues.amount)) * 100;
            this.props.setFieldsValue({allotmentRate: Number(allotmentRate).toFixed(2)});
        }
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle">配资人基本信息</p>
                <Row>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="配资人：" name="financingCustomerNo"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <Select showSearch defaultActiveFirstOption={false}
                                    showArrow={false} filterOption={false}
                                    options={this.state.customerOptions}
                                    onSearch={value => this.selectSearch(value, 'customer')}
                                    onChange={(value, option) => this.selectChange(value, option, 'customer')}/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="配资人证件类型：" name="financingCustomerType">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="配资人证件号：" name="financingCustomerIdNo">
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
                        <Form.Item label="管理支付方式：" name="serviceFeePaymentMethod"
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
                    <Form.Item label="增信措施：" name="creditMethod" className="textareaForm"
                               rules={[{required: true, message: '不能为空'}]}>
                        <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={200} showCount/>
                    </Form.Item>
                </Col>
                <Col span={24}>
                    <Form.Item label="退出方案：" name="exitMethod" className="textareaForm"
                               rules={[{required: true, message: '不能为空'}]}>
                        <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={200} showCount/>
                    </Form.Item>
                </Col>
            </div>
        );
    }
}

export default AllotmentForm;
