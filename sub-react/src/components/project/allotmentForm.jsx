/* 项目申请-配资类-新增/编辑/信息变更 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, Select, message} from 'antd';
import '@/assets/css/public.scss';
import moment from "moment";
import * as API from '@/api/index';
import UploadFile from "@/components/common/uploadFile";
import Big from "big.js";
import {filterQueryString} from '@public/';
import AllotmentFormTrans from "@/components/project/allotmentFormTrans";

let {TextArea} = Input;
let timer = null;

class AllotmentForm extends Component {
    state = {
        customerOptions: [],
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
    }

    init = (detail) => {
        let {projectBaseDTO = {}, projectAllotmentDetailsDTO = {}, projectFinancingDTO = {}} = detail;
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
            financingCustomerTypeStr: projectFinancingDTO.financingCustomerType && this.formatCustomerType(projectFinancingDTO.financingCustomerType),
            financingCustomerIdNo: projectFinancingDTO.financingCustomerIdNo,
            financingLegalName: projectFinancingDTO.legalCustomerName,
            financingLegalIdNo: projectFinancingDTO.legalCustomerIdNo,
            financingActualName: projectFinancingDTO.controlCustomerName,
            financingActualIdNo: projectFinancingDTO.controlCustomerIdNo
        };
        //交易信息
        let allotmentRate = '';
        if (projectAllotmentDetailsDTO.allotmentAmount && projectBaseDTO.amount && projectBaseDTO.amount !== 0) {
            allotmentRate = Number(new Big(projectAllotmentDetailsDTO.allotmentAmount || 0).div(new Big(projectBaseDTO.amount)) * 100).toFixed(2);
        }
        let projectAllotment = {
            amount: projectBaseDTO.amount,
            firstAmount: projectAllotmentDetailsDTO.firstAmount,
            allotmentAmount: projectAllotmentDetailsDTO.allotmentAmount,
            allotmentRate: allotmentRate,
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
        //申请信息
        let projectApply = {
            creditMethod: projectAllotmentDetailsDTO.creditMethod,
            exitMethod: projectAllotmentDetailsDTO.exitMethod,
            specialRemark: projectBaseDTO.specialRemark,
            processRemark: projectBaseDTO.processRemark
        };
        let params = {...projectBase, ...projectFinancing, ...projectAllotment, ...materials, ...projectApply};
        this.props.setFieldsValue(params);
        this.$AllotmentFormTrans.setServiceFeeRateUnit(projectAllotmentDetailsDTO.serviceFeeRateUnit);
    };
    initUint = () => {
        this.$AllotmentFormTrans.initUint();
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
            serviceFeeRateUnit: this.$AllotmentFormTrans.getServiceFeeRateUnit()
        };
        return {projectBaseForm, projectForm};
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
                    financingCustomerTypeStr: '',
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
                    financingCustomerTypeStr: this.formatCustomerType(option.type),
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
    calRate = () => {
        let allValues = this.props.getFieldsValue();
        // 配置比例 = 配资金额÷交易金额*100
        let allotmentRate = '';
        if (allValues.allotmentAmount && allValues.amount && allValues.amount !== 0) {
            allotmentRate = Number(new Big(allValues.allotmentAmount || 0).div(new Big(allValues.amount)) * 100).toFixed(2);
        }
        this.props.setFieldsValue({allotmentRate: allotmentRate});
    };
    formatCustomerType = (customerType) => {
        return customerType === 'PERSON' ? '身份证' : '社会信用代码';
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle">配资人基本信息</p>
                <Row>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="配资人：" name="financingCustomerName"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <Select showSearch defaultActiveFirstOption={false}
                                    showArrow={false} filterOption={false}
                                    options={this.state.customerOptions}
                                    onSearch={value => this.selectSearch(value, 'customer')}
                                    onChange={(value, option) => this.selectChange(value, option, 'customer')}/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="配资人证件类型：" name="financingCustomerTypeStr">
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
                    <AllotmentFormTrans onRef={ref => this.$AllotmentFormTrans = ref} calRate={this.calRate}
                                        showType="allotment"/>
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
                    <Form.Item label="增信措施：" name="creditMethod" className="textareaForm marginC"
                               rules={[{required: true, message: '不能为空'}]}>
                        <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={200} showCount/>
                    </Form.Item>
                </Col>
                <Col span={24}>
                    <Form.Item label="退出方案：" name="exitMethod" className="textareaForm marginC"
                               rules={[{required: true, message: '不能为空'}]}>
                        <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={200} showCount/>
                    </Form.Item>
                </Col>
            </div>
        );
    }
}

export default AllotmentForm;
