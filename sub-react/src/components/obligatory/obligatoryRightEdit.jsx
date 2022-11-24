/* 单户债权管理-新增/编辑/信息变更 */
import React, {Component} from 'react';
import {message, Button, Form, Row, Col, Select, Input} from 'antd';
import {MinusCircleOutlined, PlusCircleOutlined} from "@ant-design/icons";
import * as API from '@/api/index';
import {filterQueryString} from '@/public/';
import '@/assets/css/public.scss';
import UploadFile from "@/components/common/uploadFile";
import ObligorForm from "@/components/obligatory/obligorForm";
import ObligatoryRightForm from "@/components/obligatory/obligatoryRightForm";
import DisposalForm from "@/components/obligatory/disposalForm";
import DisposalPlanForm from "@/components/obligatory/disposalPlanForm";

let {TextArea} = Input;
let timer = null;

class ObligatoryRightEdit extends Component {
    assetPackageFormRef = React.createRef();
    materialsFormRef = React.createRef();
    applyRemarkFormRef = React.createRef();
    state = {
        record: {},
        modalType: 'add',
        operationType: 'ADD',
        assetPackageOptions: [],
        loading: false,
        relevantPersonApplyBasic: {
            personType: '',
            personName: '',
            personContact: '',
            remark: ''
        },
        relevantPersonApplyList: [{
            personType: '',
            personName: '',
            personContact: '',
            remark: ''
        }],
        uploadFileArray: [
            {key: '1', formLabel: '借款合同', formName: 'loanContract', refName: '$LoanContract'},
            {key: '2', formLabel: '债转公告', formName: 'debtTransNotice', refName: '$DebtTransNotice'},
            {key: '3', formLabel: '裁判文书', formName: 'adjudicativeDoc', refName: '$AdjudicativeDoc'},
            {key: '4', formLabel: '权证', formName: 'warrantFile', refName: '$WarrantFile'},
            {key: '5', formLabel: '其他债权资料', formName: 'otherDebtFile', refName: '$OtherDebtFile'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (modalType, record) => {
        this.setState({
            record: record || {},
            modalType: modalType
        }, modalType !== 'add' ? () => {
            let obligorApplyWrapper = record.obligorApplyWrapper || record.obligorWrapper || {};
            if (modalType === 'update') {
                delete obligorApplyWrapper.id;
                obligorApplyWrapper.operationType = 'UPDATE';
            }
            let operationType = modalType === 'update' ? 'UPDATE' : obligorApplyWrapper.operationType;
            this.setState({operationType: operationType});
            this.assetPackageFormRef.current.setFieldsValue({
                assetsNo: obligorApplyWrapper.assetsNo,
                assetsName: obligorApplyWrapper.assetsName
            });
            this.$ObligorForm && this.$ObligorForm.init(record);
            this.$ObligatoryRightForm && this.$ObligatoryRightForm.init(obligorApplyWrapper);
            this.$DisposalForm && this.$DisposalForm.init(obligorApplyWrapper);
            if (record.relevantPersonApplyList || record.relevantPersonList) {
                this.setState({
                    relevantPersonApplyList: record.relevantPersonApplyList || record.relevantPersonList || []
                });
            }
            this.$DisposalPlanForm && this.$DisposalPlanForm.init(record);
            let materials = {
                loanContract: obligorApplyWrapper.loanContract,
                debtTransNotice: obligorApplyWrapper.debtTransNotice,
                adjudicativeDoc: obligorApplyWrapper.adjudicativeDoc,
                warrantFile: obligorApplyWrapper.warrantFile,
                otherDebtFile: obligorApplyWrapper.otherDebtFile
            };
            this.state.uploadFileArray.map(item => materials[`${item.formName}`] = this.initUploadFile(materials[`${item.formName}`], item.refName));
            this.materialsFormRef.current.setFieldsValue(materials);
            this.applyRemarkFormRef && this.applyRemarkFormRef.current.setFieldsValue({applyRemark: obligorApplyWrapper.applyRemark});
        } : null);
    };
    assetPackageSearch = (value) => {
        if (value) {
            clearTimeout(timer);
            timer = setTimeout(async () => {
                this.getAssetPackageOption(value);
            }, 500);
        } else {
            this.setState({assetPackageOptions: []});
        }
    };
    getAssetPackageOption = (value) => {
        return API.POST(`/${API.ApiPath}/v1/assets/list`, {
            searchName: value,
            pageNum: 1,
            pageSize: 10
        }).then((res) => {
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
    assetPackageChange = (value, option) => {
        option = option.info;
        if (value) {
            this.assetPackageFormRef.current.setFieldsValue({
                assetsNo: option.assetsNo,
                assetsName: option.assetsName
            });
        }
    };
    submitApply = async (type) => {
        try {
            if (type === "save") {
                await this.$ObligorForm.editFormRef.current.validateFields(['obligorName']);
            } else if (type === "submit") {
                await this.assetPackageFormRef.current.validateFields();
                await this.$ObligorForm.editFormRef.current.validateFields();
                await this.$ObligatoryRightForm.editFormRef.current.validateFields();
                await this.$DisposalForm.editFormRef.current.validateFields();
                await this.materialsFormRef.current.validateFields();
                await this.$DisposalPlanForm.editFormRef.current.validateFields();
                await this.applyRemarkFormRef.current.validateFields();
            }
        } catch (e) {
            console.log(e);
            return;
        }
        let obligorInfo = this.$ObligorForm.getFormValue();
        let obligatoryRightInfo = this.$ObligatoryRightForm.getFormValue();
        let disposalPlanInfo = this.$DisposalPlanForm.getFormValue();
        let materialsInfo = this.materialsFormRef.current.getFieldsValue();
        this.state.uploadFileArray.map(item => materialsInfo[`${item.formName}`] = this.formatUploadFile(materialsInfo[`${item.formName}`]));
        let mainApplyDTO = Object.assign({operationType: this.state.operationType},
            this.assetPackageFormRef.current.getFieldsValue(true),
            obligorInfo.obligor,
            obligatoryRightInfo,
            this.$DisposalForm.editFormRef.current.getFieldsValue(),
            materialsInfo,
            disposalPlanInfo.disposalPlan,
            this.applyRemarkFormRef.current.getFieldsValue()
        );
        if (type === "submit") {
            if (this.state.relevantPersonApplyList.some(item => !item.personType || !item.personName)) {
                message.error('相关人员不能为空');
                return;
            }
        }
        let params = {
            mainApplyDTO: mainApplyDTO,
            relevantPersonApplyList: this.state.relevantPersonApplyList
        };
        if (mainApplyDTO.investTag === '1') {
            if (type === "submit" && obligorInfo.investApplyList.some(item => !item.companyName || !item.companyNature || !item.companyAddress || !item.registerAmount)) {
                message.error('对外投资信息不能为空');
                return;
            }
            params.investApplyList = obligorInfo.investApplyList;
        }
        if (mainApplyDTO.otherAssetsTag === '1') {
            if (type === "submit" && obligorInfo.assetsApplyList.some(item => !item.assetsType || !item.ownerName)) {
                message.error('主债务人其他资产信息不能为空');
                return;
            }
            params.assetsApplyList = obligorInfo.assetsApplyList;
        }
        if (mainApplyDTO.agentDisposalTag === '1') {
            params.agentApplyList = disposalPlanInfo.agentApplyList;
        }
        this.setState({loading: true});
        this.submit(type, params);
    };
    submit = (type, values) => {
        let params = JSON.parse(JSON.stringify(values));
        let url;
        if (type === "save") {
            url = `/${API.ApiPath}/v1/obligor/apply/save`;
        } else {
            url = `/${API.ApiPath}/v1/obligor/apply/submit`;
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
    setSelectedRow = (e, i, type, field) => {
        let item = this.state[`${type}`];
        item[i][field] = e.target ? e.target.value : e.value;
        this.setState({[`${type}`]: item});
    };
    delSelectedRow = (i, type) => {
        let items = this.state[`${type}`];
        if (items.length !== 1) {
            items.splice(i, 1);
            this.setState({[`${type}`]: items});
        } else {
            message.error('至少保留一项');
        }
    };
    addTableRow = (type) => {
        let item = this.state[`${type}List`];
        item.push(this.state[`${type}Basic`]);
        this.setState({[`${type}List`]: item});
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
    initRelevantPersonApplyList = () => {
        let relevantPersonApplyList = [];
        this.state.relevantPersonApplyList.map((item, i) => relevantPersonApplyList.push(
            <tr key={i}>
                <td>{i + 1}</td>
                <td><Input bordered={!item.personType} className="noneBorder" placeholder="请输入" value={item.personType}
                           status={item.personType ? '' : 'error'}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'relevantPersonApplyList', 'personType')}/>
                </td>
                <td><Input bordered={!item.personName} className="noneBorder" placeholder="请输入" value={item.personName}
                           status={item.personName ? '' : 'error'}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'relevantPersonApplyList', 'personName')}/>
                </td>
                <td><Input bordered={false} className="noneBorder" placeholder="请输入" value={item.personContact}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'relevantPersonApplyList', 'personContact')}/>
                </td>
                <td><Input bordered={false} className="noneBorder" placeholder="请输入" value={item.remark}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'relevantPersonApplyList', 'remark')}/>
                </td>
                <td style={{textAlign: 'center'}}>
                    <MinusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                         onClick={() => this.delSelectedRow(i, 'relevantPersonApplyList')}/>
                </td>
            </tr>
        ));
        return relevantPersonApplyList;
    };

    render() {
        return (
            <div className="fullScreenModal">
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>资产包信息</p>
                <Form ref={this.assetPackageFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="所属资产包：" name="assetsName"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <Select showSearch defaultActiveFirstOption={false}
                                        showArrow={false} filterOption={false}
                                        options={this.state.assetPackageOptions}
                                        onSearch={this.assetPackageSearch}
                                        onChange={this.assetPackageChange}
                                        disabled={this.state.modalType !== 'add'}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                {/*债务人基本信息*/}
                <ObligorForm onRef={ref => this.$ObligorForm = ref} modalType={this.state.modalType}/>
                {/*债权基本信息*/}
                <ObligatoryRightForm onRef={ref => this.$ObligatoryRightForm = ref}/>
                {/*处置价值信息*/}
                <DisposalForm onRef={ref => this.$DisposalForm = ref}/>
                {/*相关人员*/}
                <div>
                    <p className="fullScreenTitle" style={{margin: '20px 0'}}>相关人员</p>
                    <table className="commonTableLine">
                        <tbody>
                        <tr className="titleLine">
                            <td>序号</td>
                            <td className="td-required">相关人员类型</td>
                            <td className="td-required">姓名</td>
                            <td>联系方式</td>
                            <td>备注</td>
                            <td style={{textAlign: 'center'}}>
                                <PlusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                    onClick={() => this.addTableRow('relevantPersonApply')}/>
                            </td>
                        </tr>
                        {this.initRelevantPersonApplyList()}
                        </tbody>
                    </table>
                </div>
                {/*材料信息*/}
                <div>
                    <p className="fullScreenTitle" style={{margin: '20px 0'}}>材料信息</p>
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
                {/*计划处置方案信息*/}
                <DisposalPlanForm onRef={ref => this.$DisposalPlanForm = ref}/>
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

export default ObligatoryRightEdit;
