/* 项目申请-不良资产新增/编辑/信息变更 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, Select, message} from 'antd';
import '@/assets/css/public.scss';
import * as API from '@/api/index';
import {MinusCircleOutlined, PlusCircleOutlined} from "@ant-design/icons";
import AllotmentForm from "@/components/project/allotmentForm";
import AcquisitionForm from "@/components/project/acquisitionForm";
import SecuritiesForm from "@/components/project/securitiesForm";
import ManageForm from "@/components/project/manageForm";

let timer = null;

class AllotmentEdit extends Component {
    state = {
        record: {},
        modalType: 'add',
        purposeOptions: [//资金用途
            {label: '回购配资', value: '回购配资'},
            {label: '物权配资', value: '物权配资'},
            {label: '经营处置配资', value: '经营处置配资'},
            {label: '其他配资', value: '其他配资'},
            {label: '不良资产收购', value: '不良资产收购'},
            {label: '不良资产证券次级档收购', value: '不良资产证券次级档收购'}
        ],
        assetPackageOptions: [],
        managerOptions: [],
        assistantOptions: [],
        personApplyFormBasic: {
            operatorId: '',
            operatorName: "",
            operatorPhone: "",
            remark: "",
            type: "经办"
        },
        personApplyFormList: []
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    //不良资产配资类
    getAllotment = (typeDetail) => {
        return typeDetail === 'ALLOTMENT_BUYBACK' || typeDetail === 'ALLOTMENT_REAL_RIGHT' || typeDetail === 'ALLOTMENT_MANAGEMENT' || typeDetail === 'ALLOTMENT_OTHER';
    };
    init = async (modalType = 'add', record = {}, allotmentDetail = {}) => {
        this.setState({record: record, modalType: modalType});
        if (modalType === 'add') {
            if (this.getAllotment(this.props.typeDetail)) {
                //配资类
                this.$AllotmentForm.initUint();
            } else if (this.props.typeDetail === 'PA_ADMINISTRATION' || this.props.typeDetail === 'PA_PASSAGEWAY') {
                //通道/管理业务
                this.$ManageForm.initUint();
            }
            if (this.props.showType === 'disposalAcquisition') {//配资转自营
                let {projectAllotmentDetailsDTO = {}} = allotmentDetail;
                this.props.setFieldsValue({
                    assetsNo: projectAllotmentDetailsDTO.assetsNo,
                    assetsName: projectAllotmentDetailsDTO.assetsName
                });
                this.getAllotmentAssets(projectAllotmentDetailsDTO.assetsNo);
            }
        } else {
            let detail = this.props.showType === 'disposalAcquisition' ? allotmentDetail.projectPaAcquisitionDetailsDTO : await this.getAllotmentDetail(record);
            if (detail) {
                let {projectBaseDTO = {}, previousDTO = {}, personDetailsDTOS = []} = detail;
                let projectBase = {
                    projectNo: projectBaseDTO.projectNo,
                    name: projectBaseDTO.name,
                    type: projectBaseDTO.type,
                    typeDetail: projectBaseDTO.typeDetail,
                    amount: projectBaseDTO.amount
                };
                let managerList = personDetailsDTOS.filter(item => item.type === '主办');
                let personApplyFormList = personDetailsDTOS.filter(item => item.type === '经办');
                let personDetails = {};
                if (managerList.length > 0) {
                    personDetails = {
                        operatorId: managerList[0].operatorId,
                        operatorName: managerList[0].operatorName,
                        operatorDeptId: managerList[0].operatorDeptId,
                        operatorDeptName: managerList[0].operatorDeptName
                    };
                }
                this.props.setFieldsValue({...projectBase, ...previousDTO, ...personDetails});
                this.setState({personApplyFormList: personApplyFormList}, () => {
                    this.initPersonApplyList();
                });
                if (this.getAllotment(projectBaseDTO.typeDetail)) {
                    //配资类
                    this.$AllotmentForm.init(detail);
                } else if (projectBaseDTO.typeDetail === 'PA_ACQUISITION') {
                    //不良资产收购
                    this.$AcquisitionForm.init(detail);
                    let projectAcquisitionDetailsDTO = detail.projectAcquisitionDetailsDTO || {};
                    this.getAllotmentAssets(projectAcquisitionDetailsDTO.assetsNo);
                } else if (projectBaseDTO.typeDetail === 'PA_SUBORDINATED_BOND') {
                    //不良资产次级档证券收购
                    this.$SecuritiesForm.init(detail);
                } else if (projectBaseDTO.typeDetail === 'PA_ADMINISTRATION' || projectBaseDTO.typeDetail === 'PA_PASSAGEWAY') {
                    //通道/管理业务
                    this.$ManageForm.init(detail);
                }
            }
        }
    };
    getAllotmentDetail = (rowData) => {
        let url = `/${API.ApiPath}/v1/project/allotment/details/apply`;
        return API.GET(url, {projectApplyId: rowData.id}).then(async res => {
            if (res.code === '000000') {
                return res.data;
            } else {
                message.error(res.msg);
            }
        });
    };
    submit = async (type, values, callback) => {
        try {
            let personApplyFormList = [...this.state.personApplyFormList];
            personApplyFormList.unshift({
                operatorId: values.operatorId,
                operatorName: values.operatorName,
                operatorDeptId: values.operatorDeptId,
                operatorDeptName: values.operatorDeptName,
                type: '主办'
            });
            let projectBaseForm = {
                applyId: this.state.record.id || '',
                projectNo: values.projectNo,
                name: values.name,
                type: values.type,
                typeDetail: values.typeDetail,
                specialRemark: values.specialRemark,
                processRemark: values.processRemark
            };
            if (this.state.modalType === 'update' || this.state.record.operationType === 'UPDATE') {
                projectBaseForm.operationType = 'UPDATE';
            } else {
                projectBaseForm.operationType = 'ADD_UPDATE';
            }
            let params = {
                assetsNo: values.assetsNo,
                purpose: values.purpose,
                personApplyFormList: personApplyFormList
            };
            let extraForm;
            if (this.getAllotment(values.typeDetail)) {
                //配资类
                extraForm = await this.$AllotmentForm.getFormValue(values);
            } else if (values.typeDetail === 'PA_ACQUISITION') {
                //不良资产收购
                extraForm = this.$AcquisitionForm.getFormValue(values);
            } else if (values.typeDetail === 'PA_SUBORDINATED_BOND') {
                //不良资产次级档证券收购
                extraForm = this.$SecuritiesForm.getFormValue(values);
            } else if (values.typeDetail === 'PA_ADMINISTRATION' || values.typeDetail === 'PA_PASSAGEWAY') {
                //通道/管理业务
                extraForm = this.$ManageForm.getFormValue(values);
            }
            params.projectBaseForm = {...projectBaseForm, ...extraForm.projectBaseForm};
            params = Object.assign({}, params, extraForm.projectForm);
            let url = '';
            if (type === "save") {
                if (this.getAllotment(values.typeDetail)) {
                    url = `/${API.ApiPath}/v1/project/apply/allotment/save`;
                } else if (values.typeDetail === 'PA_ACQUISITION') {
                    url = `/${API.ApiPath}/v1/project/apply/acquisition/save`;
                } else if (values.typeDetail === 'PA_SUBORDINATED_BOND') {
                    url = `/${API.ApiPath}/v1/project/apply/securities/acquisition/save`;
                } else if (values.typeDetail === 'PA_ADMINISTRATION' || values.typeDetail === 'PA_PASSAGEWAY') {
                    url = `/${API.ApiPath}/v1/project/apply/manage/save`;
                }
            } else {
                if (this.getAllotment(values.typeDetail)) {
                    url = `/${API.ApiPath}/v1/project/apply/allotment/submit`;
                } else if (values.typeDetail === 'PA_ACQUISITION') {
                    url = `/${API.ApiPath}/v1/project/apply/acquisition/submit`;
                } else if (values.typeDetail === 'PA_SUBORDINATED_BOND') {
                    url = `/${API.ApiPath}/v1/project/apply/securities/acquisition/submit`;
                } else if (values.typeDetail === 'PA_ADMINISTRATION' || values.typeDetail === 'PA_PASSAGEWAY') {
                    url = `/${API.ApiPath}/v1/project/apply/manage/submit`;
                }
            }
            API.POST(url, params).then((res) => {
                callback();
                if (res.code === '000000') {
                    this.props.goBack(true);
                } else {
                    message.error(res.msg);
                }
            });
        } catch (e) {
            callback();
            console.log(e);
        }
    };
    resetAllotmentAssets = () => {
        let params = {
            previousCustomerNo: '',
            previousCustomerName: '',
            previousCustomerType: "",
            previousCustomerIdNo: '',
            legalCustomerNo: '',
            legalCustomerName: '',
            legalCustomerIdNo: '',
            controlCustomerNo: '',
            controlCustomerName: '',
            controlCustomerIdNo: ''
        };
        this.props.setFieldsValue(params);
    };
    //交易对手信息查询
    getAllotmentAssets = (assetsNo) => {
        this.resetAllotmentAssets();
        return API.GET(`/${API.ApiPath}/v1/project/allotment/assets/details`, {assetsNo: assetsNo}).then(async res => {
            if (res.code === '000000') {
                let data = res.data || {};
                this.props.setFieldsValue(data.previousCustomerDTO || {});
                this.props.setFieldsValue({
                    obligorAmount: data.obligorAmount,
                    obligorMaxAmount: data.obligorMaxAmount,
                    obligorNewAmount: data.obligorNewAmount
                });
            } else {
                message.error(res.msg);
            }
        });
    };
    selectSearch = (value, type) => {
        if (value) {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (type === 'assetPackage') {
                    this.getAssetPackageOption(value);
                } else if (type === 'manager' || type === 'assistant') {
                    this.getStaffOptions(value, type);
                }
            }, 500);
        } else {
            this.setState({[`${type}Options`]: []});
            if (type === 'assetPackage') {
                this.resetAllotmentAssets();
            } else if (type === 'manager') {
                let params = {
                    operatorNo: '',
                    operatorName: '',
                    operatorDeptNo: '',
                    operatorDeptName: ''
                };
                this.props.setFieldsValue(params);
            }
        }
    };
    selectChange = (value, option, type) => {
        option = option.info;
        if (value) {
            if (type === 'assetPackage') {
                this.props.setFieldsValue({
                    assetsNo: option.assetsNo,
                    assetsName: option.assetsName
                });
                if (this.props.typeDetail === 'PA_SUBORDINATED_BOND') {
                    let amount = this.props.getFieldsValue().amount;
                    if (!amount) {
                        this.props.setFieldsValue({
                            amount: option.amount
                        });
                    }
                }
                this.getAllotmentAssets(option.assetsNo);
            } else if (type === 'manager') {
                this.props.setFieldsValue({
                    operatorNo: option.operatorNo,
                    operatorName: option.name,
                    operatorDeptNo: option.organizeNo,
                    operatorDeptName: option.organizeName
                });
            }
        }
    };
    getAssetPackageOption = (value) => {
        return API.POST(`/${API.ApiPath}/v1/assets/list`, {searchName: value, pageNum: 1, pageSize: 10}).then((res) => {
            if (res.code === '000000') {
                let assetPackageOptions = [];
                let data = res.data || {};
                (data.list || []).forEach((item) => {
                    assetPackageOptions.push({
                        label: item.assetsName,
                        value: item.assetsNo,
                        info: item
                    });
                });
                this.setState({assetPackageOptions: assetPackageOptions});
            } else {
                this.setState({assetPackageOptions: []});
                message.error(res.msg);
            }
        });
    };
    getStaffOptions = (value, type) => {
        return API.POST('/common/sys/v1/operator/list', {nameOrPhoneNum: value, pageNum: 1, pageSize: 10}).then(res => {
            if (res.code === '000000') {
                let options = [];
                let data = res.data || {};
                (data.list || []).forEach((item) => {
                    options.push({
                        label: `${item.name} | ${item.organizeName}`,
                        value: item.operatorNo,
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
    initPersonApplyList = () => {
        let personApplyFormList = [];
        if (this.state.personApplyFormList && this.state.personApplyFormList.length > 0) {
            personApplyFormList = this.state.personApplyFormList.map((item, i) => {
                return <tr key={i}>
                    <td>{i + 1}</td>
                    <td><Select showSearch defaultActiveFirstOption={false}
                                showArrow={false} filterOption={false} options={this.state.assistantOptions}
                                value={item.operatorName}
                                style={{marginTop: '3px'}}
                                className="noneBorder table-td-select"
                                onSearch={value => this.selectSearch(value, 'assistant')}
                                onChange={(value, option) => this.setSelectedRow(option, i, 'personApplyFormList', 'operatorName')}/>
                    </td>
                    <td><Input bordered={false} className="noneBorder" placeholder="请输入" value={item.operatorPhone}
                               disabled
                               onChange={(...arg) => this.setSelectedRow(...arg, i, 'personApplyFormList', 'operatorPhone')}/>
                    </td>
                    <td><Input bordered={false} className="noneBorder" placeholder="请输入" value={item.remark}
                               onChange={(...arg) => this.setSelectedRow(...arg, i, 'personApplyFormList', 'remark')}/>
                    </td>
                    <td style={{textAlign: 'center'}}><span>
                        <MinusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                             onClick={() => this.delSelectedRow(i, 'personApplyFormList')}/></span></td>
                </tr>;
            });
        } else {
            personApplyFormList.push(
                <tr key={1}>
                    <td colSpan={5} style={{textAlign: 'center'}}>暂无数据</td>
                </tr>
            );
        }
        return personApplyFormList;
    };
    setSelectedRow = (e, i, type, field) => {
        let item = this.state[`${type}`];
        item[i][field] = e.target ? e.target.value : e.value;
        if (field === 'operatorName') {
            item[i]['operatorId'] = e.info.id;
            item[i]['operatorName'] = e.info.name;
            item[i]['operatorPhone'] = e.info.mobile;
        }
        this.setState({[`${type}`]: item});
    };
    addTableRow = () => {
        this.setState({assistantOptions: []});
        let item = this.state.personApplyFormList;
        item.push({...this.state.personApplyFormBasic});
        this.setState({personApplyFormList: item});
    };
    delSelectedRow = (i, type) => {
        let items = this.state[`${type}`];
        if (items.length > 0) {
            items.splice(i, 1);
            this.setState({[`${type}`]: items});
        }
    };

    render() {
        return (
            <div>
                <Row>
                    {
                        (this.state.modalType !== 'add' && this.props.showType !== 'disposalAcquisition') &&
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="项目编号：" name="projectNo">
                                <Input placeholder="请输入" disabled/>
                            </Form.Item>
                        </Col>
                    }
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="所含资产包：" name="assetsName"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <Select showSearch defaultActiveFirstOption={false}
                                    showArrow={false} filterOption={false}
                                    options={this.state.assetPackageOptions}
                                    onSearch={value => this.selectSearch(value, 'assetPackage')}
                                    onChange={(value, option) => this.selectChange(value, option, 'assetPackage')}
                                    disabled={this.state.modalType === 'update' || this.props.showType === 'disposalAcquisition'}/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="资金用途：" name="purpose" rules={[{required: true, message: '不能为空'}]}>
                            <Select options={this.state.purposeOptions} disabled={this.state.modalType === 'update'}/>
                        </Form.Item>
                    </Col>
                </Row>
                <p className="fullScreenTitle">主办及经办人员信息</p>
                <Row>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="主办人员：" name="operatorName"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <Select showSearch defaultActiveFirstOption={false}
                                    showArrow={false} filterOption={false}
                                    options={this.state.managerOptions}
                                    onSearch={value => this.selectSearch(value, 'manager')}
                                    onChange={(value, option) => this.selectChange(value, option, 'manager')}/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="部门：" name="operatorDeptName">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                </Row>
                <Row>
                    <table className="commonTableLine">
                        <tbody>
                        <tr>
                            <td colSpan={5} className="tdTitle">经办人员</td>
                        </tr>
                        <tr className="titleLine">
                            <td>序号</td>
                            <td>经办人员</td>
                            <td>联系方式</td>
                            <td>备注</td>
                            <td style={{textAlign: 'center'}}>
                                <PlusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                    onClick={() => this.addTableRow()}/>
                            </td>
                        </tr>
                        {this.initPersonApplyList()}
                        </tbody>
                    </table>
                </Row>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>交易对手信息</p>
                <Row>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="交易对手名称：" name="previousCustomerName">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="交易对手证件类型：" name="previousCustomerType">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="交易对手证件号：" name="previousCustomerIdNo">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="法定代表人：" name="legalCustomerName">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="法定代表人证件号：" name="legalCustomerIdNo">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="实际控制人：" name="controlCustomerName">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="实际控制人证件号：" name="controlCustomerIdNo">
                            <Input placeholder="请输入" disabled/>
                        </Form.Item>
                    </Col>
                </Row>
                {/*配资类*/
                    this.getAllotment(this.props.typeDetail) &&
                    <AllotmentForm onRef={ref => this.$AllotmentForm = ref}
                                   setFieldsValue={value => this.props.setFieldsValue(value)}
                                   getFieldsValue={this.props.getFieldsValue}/>
                }
                {/*不良资产收购*/
                    this.props.typeDetail === 'PA_ACQUISITION' &&
                    <AcquisitionForm onRef={ref => this.$AcquisitionForm = ref}
                                     setFieldsValue={value => this.props.setFieldsValue(value)}
                                     getFieldsValue={this.props.getFieldsValue}/>
                }
                {/*不良资产次级档证券收购*/
                    this.props.typeDetail === 'PA_SUBORDINATED_BOND' &&
                    <SecuritiesForm onRef={ref => this.$SecuritiesForm = ref}
                                    setFieldsValue={value => this.props.setFieldsValue(value)}
                                    getFieldsValue={this.props.getFieldsValue}/>
                }
                {/*通道/管理业务*/
                    (this.props.typeDetail === 'PA_ADMINISTRATION' || this.props.typeDetail === 'PA_PASSAGEWAY') &&
                    <ManageForm onRef={ref => this.$ManageForm = ref}
                                setFieldsValue={value => this.props.setFieldsValue(value)}
                                getFieldsValue={this.props.getFieldsValue}/>
                }
            </div>
        );
    }
}

export default AllotmentEdit;
