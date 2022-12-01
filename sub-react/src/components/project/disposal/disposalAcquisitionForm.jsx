/* 项目申请-配资处置申请-配资转自营 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, Select} from 'antd';
import '@/assets/css/public.scss';
import AllotmentEdit from "@/components/project/allotmentEdit";

let {TextArea} = Input;

class DisposalAcquisitionForm extends Component {
    formRef = React.createRef();
    state = {
        detail: {},
        typeOptions: [
            {
                label: '不良资产业务',
                value: 'ALLOTMENT'
            }
        ],
        allotmentTypeDetailOptions: [
            {
                label: '不良资产收购',
                value: 'PA_ACQUISITION'
            }
        ],
        purposeOptions: [//资金用途
            {label: '回购配资', value: 'ALLOTMENT_BUYBACK'},
            {label: '物权配资', value: 'ALLOTMENT_REAL_RIGHT'},
            {label: '经营处置配资', value: 'ALLOTMENT_MANAGEMENT'},
            {label: '不良资产收购', value: 'PA_ACQUISITION'},
            {label: '不良资产证券次级档收购', value: 'PA_SUBORDINATED_BOND'},
            {label: '其他配资', value: 'ALLOTMENT_OTHER'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record, detail, modalType) => {
        this.setState({detail: detail});
        let projectBaseDTO = detail.projectBaseDTO || {};
        if (modalType === 'add') {
            projectBaseDTO.type = 'ALLOTMENT';
            projectBaseDTO.typeDetail = 'PA_ACQUISITION';
        }
        this.$AllotmentEdit.init(modalType, record, detail);
    };
    getFormValue = () => {
        let values = this.formRef.current.getFieldsValue(true);
        let personApplyFormList = [...this.$AllotmentEdit.state.personApplyFormList];
        personApplyFormList.unshift({
            operatorId: values.operatorId,
            operatorName: values.operatorName,
            operatorDeptId: values.operatorDeptId,
            operatorDeptName: values.operatorDeptName,
            type: '主办'
        });
        let projectFinancingDTO = this.state.detail.projectFinancingDTO || {};
        let projectBaseForm = {
            projectNo: values.projectNo,
            name: values.name,
            type: values.type,
            typeDetail: values.typeDetail,
            specialRemark: values.specialRemark,
            processRemark: values.processRemark,
            operationType: 'PROJECT_PA_ACQUISITION'
        };
        if (Object.keys(projectFinancingDTO).length > 0) {
            projectBaseForm.financingCustomerNo = projectFinancingDTO.financingCustomerNo;
            projectBaseForm.financingCustomerName = projectFinancingDTO.financingCustomerName;
            projectBaseForm.financingCustomerType = projectFinancingDTO.financingCustomerType;
        }
        let params = {
            assetsNo: values.assetsNo,
            purpose: values.purpose,
            personApplyFormList: personApplyFormList
        };
        let extraForm = this.$AllotmentEdit.$AcquisitionForm.getFormValue(values);
        params.projectBaseForm = {...projectBaseForm, ...extraForm.projectBaseForm};
        params = Object.assign({}, params, extraForm.projectForm);
        return params;
    };
    getFieldsValue = () => {
        return this.formRef.current.getFieldsValue(true);
    };
    setFieldsValue = (params) => {
        this.formRef.current.setFieldsValue(params);
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle">项目基本信息</p>
                <Form ref={this.formRef} className="common_formStyle accountForm" labelWrap
                      initialValues={{type: 'ALLOTMENT', typeDetail: 'PA_ACQUISITION'}}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="项目名称：" name="name" rules={[{required: true, message: '项目名称不能为空'}]}>
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="金融业务分类：" name="type"
                                       rules={[{required: true, message: '金融业务分类不能为空'}]}>
                                <Select options={this.state.typeOptions} disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="二级细分业务：" name="typeDetail"
                                       rules={[{required: true, message: '二级细分业务不能为空'}]}>
                                <Select options={this.state.allotmentTypeDetailOptions} disabled/>
                            </Form.Item>
                        </Col>
                        <AllotmentEdit onRef={ref => this.$AllotmentEdit = ref}
                                       showType="disposalAcquisition"
                                       typeDetail="PA_ACQUISITION"
                                       setFieldsValue={value => this.setFieldsValue(value)}
                                       getFieldsValue={this.getFieldsValue}/>
                        <Col span={24}>
                            <Form.Item label="特殊事项：" name="specialRemark" className="textareaForm marginC">
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={200}
                                          showCount/>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item label="申请说明：" name="processRemark" className="textareaForm marginC"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </div>
        );
    }
}

export default DisposalAcquisitionForm;
