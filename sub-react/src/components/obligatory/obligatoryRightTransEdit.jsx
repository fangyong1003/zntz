/* 单户债权管理-新增/编辑 */
import React, {Component} from 'react';
import {message, Button, Form, Row, Col, Select, Input} from 'antd';
import * as API from '@/api/index';
import {filterQueryString} from '@/public/';
import '@/assets/css/public.scss';
import UploadFile from "@/components/common/uploadFile";
import ObligorsForm from "@/components/obligatory/trans/obligorsForm";
import AssigneeCustomerForm from "@/components/obligatory/trans/assigneeCustomerForm";
import AssignorCustomerForm from "@/components/obligatory/trans/assignorCustomerForm";

let {TextArea} = Input;
let timer = null;

class ObligatoryRightEdit extends Component {
    basicFormRef = React.createRef();
    materialsFormRef = React.createRef();
    applyRemarkFormRef = React.createRef();
    state = {
        record: {},
        modalType: '',
        projectOptions: [],
        operationTypeOptions: [//处置方式
            {label: '转让', value: 'TRANS'}
        ],
        loading: false,
        uploadFileArray: [
            {key: '1', formLabel: '申请报告', formName: 'applyFile', refName: '$ApplyFile'},
            {key: '2', formLabel: '转让协议', formName: 'transAgreement', refName: '$TransAgreement'},
            {key: '3', formLabel: '其他资料', formName: 'otherFile', refName: '$OtherFile'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (modalType, record) => {
        this.setState({
            record: record || {},
            modalType: modalType
        }, () => {
            if (modalType === 'trans') {
                this.basicFormRef.current.setFieldsValue({operationType: 'TRANS'});
                this.$AssigneeCustomerForm && this.$AssigneeCustomerForm.initUint();
                return;
            }
            this.basicFormRef.current.setFieldsValue({
                projectNo: record.projectNo,
                projectName: record.projectName,
                assetsNo: record.assetsNo,
                assetsName: record.assetsName,
                operationType: record.operationType
            });
            this.$ObligorsForm && this.$ObligorsForm.init(record);
            this.$AssigneeCustomerForm && this.$AssigneeCustomerForm.init(record);
            this.$AssignorCustomerForm && this.$AssignorCustomerForm.init(record);
            this.state.uploadFileArray.map(item => record[`${item.formName}`] = this.initUploadFile(record[`${item.formName}`], item.refName));
            this.materialsFormRef.current.setFieldsValue(record);
            this.applyRemarkFormRef && this.applyRemarkFormRef.current.setFieldsValue({applyRemark: record.applyRemark});
        });
    };
    selectSearch = (value) => {
        if (value) {
            clearTimeout(timer);
            timer = setTimeout(async () => {
                this.getProjectOptions(value);
            }, 500);
        } else {
            this.setState({projectOptions: []});
        }
    };
    getProjectOptions = (value) => {
        return API.POST(`/${API.ApiPath}/v2/project/list`, {
            projectName: value,
            type: 'ALLOTMENT',
            status: '3',
            pageNum: 1,
            pageSize: 10
        }).then((res) => {
            if (res.code === '000000') {
                let projectOptions = [];
                let data = res.data || {};
                (data.list || []).forEach((item) => {
                    if (item.typeDetail === 'PA_ACQUISITION' || item.typeDetail === 'PA_SUBORDINATED_BOND' || item.typeDetail === 'PA_ADMINISTRATION' || item.typeDetail === 'PA_PASSAGEWAY') {
                        projectOptions.push({
                            label: item.name,
                            value: item.projectNo,
                            info: item
                        });
                    }
                });
                this.setState({projectOptions: projectOptions});
            } else {
                this.setState({projectOptions: []});
                message.error(res.msg);
            }
        });
    };
    selectChange = (value, option) => {
        option = option.info;
        if (value) {
            this.basicFormRef.current.setFieldsValue({
                projectNo: option.projectNo,
                projectName: option.name,
                assetsNo: option.assetsNo,
                assetsName: option.assetsName
            });
        }
    };
    submitApply = async (type) => {
        try {
            if (type === "save") {
                await this.basicFormRef.current.validateFields(['projectName']);
                await this.$AssigneeCustomerForm.editFormRef.current.validateFields(['customerName']);
            } else if (type === "submit") {
                await this.basicFormRef.current.validateFields();
                await this.$AssigneeCustomerForm.editFormRef.current.validateFields();
                await this.$AssignorCustomerForm.editFormRef.current.validateFields();
                await this.materialsFormRef.current.validateFields();
                await this.applyRemarkFormRef.current.validateFields();
            }
        } catch (e) {
            console.log(e);
            return;
        }
        if (type === "submit" && this.$ObligorsForm.state.obligorList.length <= 0) {
            message.error('债权人列表不可为空');
            return;
        }
        let assigneeCustomerData = this.$AssigneeCustomerForm.getFormValue();
        let assignorCustomerData = this.$AssignorCustomerForm.getFormValue();
        let materialsInfo = this.materialsFormRef.current.getFieldsValue();
        this.state.uploadFileArray.map(item => materialsInfo[`${item.formName}`] = this.formatUploadFile(materialsInfo[`${item.formName}`]));
        let params = Object.assign({
                assigneeCustomerNo: assigneeCustomerData.customerNo,
                preTransDate: assigneeCustomerData.preTransDate,
                preTransBaseDate: assigneeCustomerData.preTransBaseDate,
                preTransAmount: assigneeCustomerData.preTransAmount,
                preTransAmountUnit: assigneeCustomerData.preTransAmountUnit,
                paymentMethod: assigneeCustomerData.paymentMethod,
                repayPlanRemark: assigneeCustomerData.repayPlanRemark,
                assignorCustomerNo: assignorCustomerData.customerNo,
                entrustDate: assignorCustomerData.entrustDate,
                obligorNoList: this.$ObligorsForm.getFormValue()
            },
            this.basicFormRef.current.getFieldsValue(true),
            materialsInfo,
            this.applyRemarkFormRef.current.getFieldsValue()
        );
        if (this.state.modalType === 'transEdit') {
            params.id = this.state.record.id;
        }
        this.setState({loading: true});
        this.submit(type, params);
    };
    submit = (type, values) => {
        let params = JSON.parse(JSON.stringify(values));
        let url;
        if (type === "save") {
            url = `/${API.ApiPath}/v1/obligor/trans/apply/save`;
        } else {
            url = `/${API.ApiPath}/v1/obligor/trans/apply/submit`;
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
    uploadCallBack = (fileList, formName) => {
        this.materialsFormRef.current.setFieldsValue({[formName]: fileList});
    };

    render() {
        return (
            <div className="fullScreenModal">
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>基础信息</p>
                <Form ref={this.basicFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="所属项目：" name="projectName"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <Select showSearch defaultActiveFirstOption={false}
                                        showArrow={false} filterOption={false}
                                        options={this.state.projectOptions}
                                        onSearch={this.selectSearch}
                                        onChange={this.selectChange}
                                        disabled={this.state.modalType !== 'trans'}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="处置方式：" name="operationType">
                                <Select options={this.state.operationTypeOptions} disabled/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                {/*转让债权信息*/}
                <ObligorsForm onRef={ref => this.$ObligorsForm = ref}/>
                {/*债权转让信息*/}
                <AssigneeCustomerForm onRef={ref => this.$AssigneeCustomerForm = ref}/>
                {/*委托人基本信息*/}
                <AssignorCustomerForm onRef={ref => this.$AssignorCustomerForm = ref}/>
                {/*材料附件*/}
                <div>
                    <p className="fullScreenTitle" style={{margin: '20px 0'}}>材料附件</p>
                    <Form ref={this.materialsFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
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
                    </Form>
                </div>
                <Form ref={this.applyRemarkFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}
                      style={{margin: '20px 0'}}>
                    <Row>
                        <Col span={24}>
                            <Form.Item label="申请说明：" name="applyRemark" className="textareaForm"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                <div className="FuscreenFooter">
                    <Button className="defaultBtn" onClick={() => this.props.goBack()}>取消</Button>
                    <Button className="defaultBtn" loading={this.state.loading}
                            onClick={() => this.submitApply('save')}>保存</Button>
                    <Button className="goldBtn" loading={this.state.loading}
                            onClick={() => this.submitApply('submit')}>提交</Button>
                </div>
            </div>
        );
    }
}

export default ObligatoryRightEdit;
