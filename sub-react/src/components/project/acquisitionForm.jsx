/* 项目申请-不良资产收购-新增/编辑/信息变更 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker, Select} from 'antd';
import '@/assets/css/public.scss';
import moment from "moment";
import UploadFile from "@/components/common/uploadFile";
import {filterQueryString} from '@public/';

let {TextArea} = Input;

class AcquisitionForm extends Component {
    state = {
        acquisitionMethodOptions: [//拟收购方式
            {label: '协议转让', value: 'AGREEMENT_TRANS'},
            {label: '公开竞拍', value: 'AUCTION'},
            {label: '其他', value: 'OTHER'}
        ],
        paymentMethodOptions: [//付款方式
            {label: '一次性付款', value: '一次性付款'},
            {label: '分期付款', value: '分期付款'}
        ],
        debtTransNumOptions: [//债权流转次数
            {label: '一手包', value: '1'},
            {label: '二手包', value: '2'}
        ],
        uploadFileArray: [
            {key: '1', formLabel: '尽调报告', formName: 'dueDiligenceReport', refName: '$DueDiligenceReport'},
            {key: '2', formLabel: '项目资料', formName: 'projectMaterialReport', refName: '$ProjectMaterialReport'},
            {key: '3', formLabel: '补充资料', formName: 'supplementInfo', refName: '$SupplementInfo'},
            {key: '4', formLabel: '交易对手资料', formName: 'transInfo', refName: '$TransInfo'},
            {key: '5', formLabel: '其他资料', formName: 'otherReport', refName: '$OtherReport'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (detail) => {
        let {projectBaseDTO = {}, projectAcquisitionDetailsDTO = {}} = detail;
        let projectBase = {
            assetsNo: projectAcquisitionDetailsDTO.assetsNo,
            assetsName: projectAcquisitionDetailsDTO.assetsName,
            purpose: projectAcquisitionDetailsDTO.purpose
        };
        //交易信息
        let projectAcquisition = {
            amount: projectBaseDTO.amount,
            preAcquisitionDate: projectAcquisitionDetailsDTO.preAcquisitionDate ? moment(projectAcquisitionDetailsDTO.preAcquisitionDate, 'YYYY-MM-DD') : '',
            transBaseDate: projectAcquisitionDetailsDTO.transBaseDate ? moment(projectAcquisitionDetailsDTO.transBaseDate, 'YYYY-MM-DD') : '',
            acquisitionMethod: projectAcquisitionDetailsDTO.acquisitionMethod,
            paymentMethod: projectAcquisitionDetailsDTO.paymentMethod,
            debtTransNum: projectAcquisitionDetailsDTO.debtTransNum,
            paymentPlan: projectAcquisitionDetailsDTO.paymentPlan
        };
        //材料附件
        let materials = {
            dueDiligenceReport: projectBaseDTO.dueDiligenceReport,
            projectMaterialReport: projectBaseDTO.projectMaterialReport,
            otherReport: projectBaseDTO.otherReport,
            supplementInfo: projectAcquisitionDetailsDTO.supplementInfo,
            transInfo: projectAcquisitionDetailsDTO.transInfo
        };
        this.state.uploadFileArray.map(item => materials[item.formName] = this.initUploadFile(materials[item.formName], item.refName));
        console.log(materials);
        //申请信息
        let projectApply = {
            specialRemark: projectBaseDTO.specialRemark,
            processRemark: projectBaseDTO.processRemark
        };
        let params = {...projectBase, ...projectAcquisition, ...materials, ...projectApply};
        this.props.setFieldsValue(params);
    };
    getFormValue = (values) => {
        let projectBaseForm = {
            amount: values.amount,
            dueDiligenceReport: this.formatUploadFile(values.dueDiligenceReport),
            projectMaterialReport: this.formatUploadFile(values.projectMaterialReport),
            otherReport: this.formatUploadFile(values.otherReport)
        };
        let projectForm = {
            preAcquisitionDate: values.preAcquisitionDate ? moment(values.preAcquisitionDate).format('YYYY-MM-DD') : '',
            transBaseDate: values.transBaseDate ? moment(values.transBaseDate).format('YYYY-MM-DD') : '',
            acquisitionMethod: values.acquisitionMethod,
            paymentMethod: values.paymentMethod,
            debtTransNum: values.debtTransNum,
            paymentPlan: values.paymentPlan,
            supplementInfo: this.formatUploadFile(values.supplementInfo),
            transInfo: this.formatUploadFile(values.transInfo)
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

    render() {
        return (
            <div>
                <p className="fullScreenTitle">交易信息</p>
                <Row>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="交易金额：" name="amount"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="债权本息总额：" name="obligorAmount"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="抵押债权总额：" name="obligorMaxAmount"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="抵押物评估总额：" name="obligorNewAmount"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="拟收购日期" name="preAcquisitionDate" rules={[{required: true, message: '不能为空'}]}>
                            <DatePicker format="YYYY-MM-DD"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="受让基准日" name="transBaseDate" rules={[{required: true, message: '不能为空'}]}>
                            <DatePicker format="YYYY-MM-DD"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="拟收购方式：" name="acquisitionMethod" rules={[{required: true, message: '不能为空'}]}>
                            <Select options={this.state.acquisitionMethodOptions}/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="付款方式：" name="paymentMethod"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <Select options={this.state.paymentMethodOptions}/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="债权流转次数：" name="debtTransNum"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <Select options={this.state.debtTransNumOptions}/>
                        </Form.Item>
                    </Col>
                    <Col span={24}>
                        <Form.Item label="分期付款计划：" name="paymentPlan" className="textareaForm marginC">
                            <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}/>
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
                                                uploadCallBack={fileList => {
                                                    this.uploadCallBack(fileList, item.formName);
                                                }}/>
                                </Form.Item>
                            </Col>
                        ))
                    }
                </Row>
                <p className="fullScreenTitle">申请信息</p>
            </div>
        );
    }
}

export default AcquisitionForm;
