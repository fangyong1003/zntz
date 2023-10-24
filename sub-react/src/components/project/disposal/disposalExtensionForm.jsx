/* 项目申请-配资处置申请-展期 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker} from 'antd';
import '@/assets/css/public.scss';
import UploadFile from "@/components/common/uploadFile";
import AllotmentFormTransCommon from "@/components/project/allotmentFormTransCommon";
import Big from "big.js";
import moment from "moment";
import {filterQueryString} from '@/public/';

let {TextArea} = Input;

class DisposalExtensionForm extends Component {
    formRef = React.createRef();
    state = {
        uploadFileArray: [
            {key: '1', formLabel: '展期还款说明书', formName: 'voucher', refName: '$Voucher'},
            {key: '2', formLabel: '其他资料', formName: 'otherReport', refName: '$OtherReport'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record, modalType) => {
        if (modalType === 'edit') {
            let {projectBaseDTO = {}, projectExtensionDetailsDTO = {}} = record;
            let params = Object.assign({}, projectExtensionDetailsDTO);
            params.otherReport = projectBaseDTO.otherReport;
            params.processRemark = projectBaseDTO.processRemark;
            params.extensionStartTime = params.extensionStartTime ? moment(params.extensionStartTime, 'YYYY-MM-DD') : '';
            this.state.uploadFileArray.map(item => params[`${item.formName}`] = this.initUploadFile(params[`${item.formName}`], item.refName));
            this.formRef.current.setFieldsValue(params);
            this.setServiceFeeRateUnit(params.serviceFeeRateUnit);
        } else {
            this.initUint();
        }
        this.calAmount(record);
    };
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
    initUploadFile = (file, formName) => {
        let fileList = [];
        if (file) {
            (file.split(',') || []).map(item => fileList.push({name: filterQueryString(item), url: item}));
            this[`${formName}`].initValues(fileList);
        }
        return fileList;
    };
    uploadCallBack = (fileList, formName) => {
        this.formRef.current.setFieldsValue({[formName]: fileList});
    };
    calAmount = (record) => {
        let {projectBaseDTO = {}, projectRepaymentZgDetailsDTOS = []} = record;
        let totalPrincipal = 0;
        //展期本金=交易金额(项目信息)-实还总本金和
        projectRepaymentZgDetailsDTOS.forEach(({principal}) => {
            totalPrincipal = new Big(totalPrincipal).plus(new Big(principal || 0));
        });
        let extensionPrincipal = new Big(projectBaseDTO.amount || 0).minus(new Big(totalPrincipal)).toFixed(2);
        this.formRef.current.setFieldsValue({principal: extensionPrincipal});
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle">展期信息</p>
                <Form ref={this.formRef} className="common_formStyle accountForm" labelWrap>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="展期本金：" name="principal"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="展期利息：" name="interest"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="展期期限：" name="term"
                                       rules={[{
                                           required: true,
                                           validator: (rule, value, callback) => this.validatorNumber(rule, value, callback, /^\d*?$/)
                                       }]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="月"/>
                            </Form.Item>
                        </Col>
                        <AllotmentFormTransCommon onRef={ref => this.$AllotmentFormTransCommon = ref}
                                                  showType="allotmentExtension"/>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="展期开始时间" name="extensionStartTime"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <DatePicker format="YYYY-MM-DD"/>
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

export default DisposalExtensionForm;
