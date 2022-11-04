/* 单户债权管理-新增/编辑 */
import React, {Component} from 'react';
import {message, Button, Form, Row, Col, Select, Input, DatePicker} from 'antd';
import {MinusCircleOutlined, PlusCircleOutlined} from "@ant-design/icons";
import * as API from '@/api/index';
import {filterQueryString} from '@/public/';
import '@/assets/css/public.scss';
import styles from '@assets/css/apply.module.scss';
import moment from 'moment';
import UploadFile from "@/components/common/uploadFile";
import DebtorForm from "@/components/obligatory/debtorForm";
import CreditRightForm from "@/components/obligatory/creditRightForm";
import DispositionForm from "@/components/obligatory/dispositionForm";
import PlannedDispositionForm from "@/components/obligatory/plannedDispositionForm";

let timer = null;

class CreditRightEdit extends Component {
    assetPackageFormRef = React.createRef();
    materialsFormRef = React.createRef();
    state = {
        record: {},
        modalType: 'add',
        assetPackageOptions: [],
        loading: false,
        relatedPersonnelBasic: {
            index: '1',
            person: '',
            name: '',
            phone: '',
            remark: ''
        },
        relatedPersonnelList: [{
            index: '1',
            person: '',
            name: '',
            phone: '',
            remark: ''
        }],
        uploadFileArray: [
            {key: '1', formLabel: '借款合同', formName: 'contract1', refName: '$Report1'},
            {key: '2', formLabel: '债转公告', formName: 'contract2', refName: '$Report2'},
            {key: '3', formLabel: '裁判文书', formName: 'contract3', refName: '$Report3'},
            {key: '4', formLabel: '权证', formName: 'contract4', refName: '$Report4'},
            {key: '5', formLabel: '其他债权资料', formName: 'contract5', refName: '$Report5'}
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
            record.establishTime = record.establishTime && moment(record.establishTime, 'YYYY-MM-DD');
            record.establishTime1 = record.establishTime1 && moment(record.establishTime1, 'YYYY-MM-DD');
            this.assetPackageFormRef.current.setFieldsValue({packageName: record.packageName});
            this.$DebtorForm && this.$DebtorForm.init(record);
            this.$CreditRightForm && this.$CreditRightForm.init(record);
            this.$DispositionForm && this.$DispositionForm.init(record);
            if (record.customerBankApplyWrappers) {
                this.setState({
                    relatedPersonnelList: record.customerBankApplyWrappers || [this.state.relatedPersonnelBasic]
                });
            }
            this.state.uploadFileArray.map(item => record[`${item.formName}`] = this.initUploadFile(record[`${item.formName}`], item.refName));
            this.$PlannedDispositionForm && this.$PlannedDispositionForm.init(record);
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
        return API.POST(`/${API.ApiPath}/v1/customer/list`, {
            searchName: value,
            pageNum: 1,
            pageSize: 10
        }).then((res) => {
            if (res.code === '000000') {
                let assetPackageOptions = [];
                let data = res.data || {};
                (data.listSearchDTOList || []).forEach((item) => {
                    assetPackageOptions.push({
                        label: item.name,
                        value: item.customerNo,
                        info: item
                    });
                });
                this.setState({assetPackageOptions: assetPackageOptions});
            } else {
                this.setState({assetPackageOptions: []});
                message.error(res.msg, 5);
            }
        });
    };
    assetPackageChange = (value, option) => {
        if (!value) {
            this.assetPackageFormRef.current.setFieldsValue({
                packageNo: option.customerNo,
                packageName: option.name
            });
        }
    };
    submitApply = async (type) => {
        if (type === "submit") {
            try {
                await this.assetPackageFormRef.current.validateFields();
                await this.$DebtorForm.editFormRef.current.validateFields();
                await this.$CreditRightForm.editFormRef.current.validateFields();
            } catch (e) {
                console.log(e);
            }
        }
        this.setState({loading: true});
        let params = Object.assign({},
            this.assetPackageFormRef.current.getFieldsValue(true),
            this.$DebtorForm.getFormValue(),
            this.$CreditRightForm.editFormRef.current.getFieldsValue(true),
            this.$DispositionForm.editFormRef.current.getFieldsValue(true),
            this.materialsFormRef.current.getFieldsValue(true),
            this.$PlannedDispositionForm.editFormRef.current.getFieldsValue(true)
        );
        this.submit(type, params);
    };
    submit = (type, values) => {
        let params = JSON.parse(JSON.stringify(values));
        params.relatedPersonnelList = this.state.relatedPersonnelList ? this.state.relatedPersonnelList : [];
        this.state.uploadFileArray.map(item => params[`${item.formName}`] = this.formatUploadFile(params[`${item.formName}`]));
        let url;
        if (type === "save") {
            url = `/${API.ApiPath}/v1/customer/add`;
        } else {
            url = `/${API.ApiPath}/v1/customer/edit`;
        }
        API.POST(url, params).then((res) => {
            this.setState({loading: false});
            if (res.code === '000000') {
                this.props.goBack(true);
            } else {
                message.error(res.msg, 5);
            }
        });
    };
    setSelectedRow = (e, i, type, field) => {
        let item = this.state[`${type}`];
        item[i][field] = e.target.value;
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
    addTableRow = (i, type) => {
        let item = this.state[`${type}List`];
        item.push(this.state[`${type}Basic`]);
        this.setState({[`${type}List`]: item});
    };
    initUploadFile = (file, formName) => {
        let fileList = [];
        if (file) {
            fileList = [{name: filterQueryString(file), url: file}];
            this[`${formName}`].initValues(fileList);
        }
        return fileList;
    };
    formatUploadFile = (file) => {
        if (file) {
            let filePath = [];
            file.map((file) => filePath.push(file.url));
            file = filePath.join(',');
        }
        return file;
    };
    uploadCallBack = (fileList, formName) => {
        this.materialsFormRef.current.setFieldsValue({[formName]: fileList});
    };

    render() {
        let relatedPersonnelList = [];
        this.state.relatedPersonnelList.map((item, i) => relatedPersonnelList.push(
            <tr key={i}>
                <td>{i}</td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.person}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'relatedPersonnelList', 'person')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.name}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'relatedPersonnelList', 'name')}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.phone}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'relatedPersonnelList', 'phone')}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.remark}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'relatedPersonnelList', 'remark')}/>
                </td>
                <td style={{width: '150px'}}>
                    <span><MinusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                               onClick={() => this.delSelectedRow(i, 'relatedPersonnelList')}/></span>
                    {i == 0 ?
                        <span style={{marginLeft: 10}}>
                            <PlusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                onClick={() => this.addTableRow(i, 'relatedPersonnel')}/></span> : ''}
                </td>
            </tr>
        ));

        return (
            <div className="fullScreenModal">
                <p className="fullScreenTitle">资产包信息</p>
                <Form ref={this.assetPackageFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="所属资产包：" name="packageName"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <Select showSearch defaultActiveFirstOption={false}
                                        showArrow={false} filterOption={false}
                                        options={this.state.assetPackageOptions}
                                        onSearch={this.assetPackageSearch}
                                        onChange={this.assetPackageChange}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                {/*债务人基本信息*/}
                <DebtorForm onRef={ref => this.$DebtorForm = ref}/>
                {/*债权基本信息*/}
                <CreditRightForm onRef={ref => this.$CreditRightForm = ref}/>
                {/*处置价值信息*/}
                <DispositionForm onRef={ref => this.$DispositionForm = ref}/>
                {/*相关人员*/}
                <div>
                    <p className="fullScreenTitle">相关人员</p>
                    <table className={styles.tableStyle}>
                        <tbody>
                        <tr className={styles.titleLine}>
                            <td className={styles.leftBord}>序号</td>
                            <td className={styles.leftBord}>相关人员类型</td>
                            <td className={styles.leftBord}>姓名</td>
                            <td className={styles.leftBord}>联系方式</td>
                            <td className={styles.leftBord}>备注</td>
                            <td>操作</td>
                        </tr>
                        {relatedPersonnelList}
                        </tbody>
                    </table>
                </div>
                {/*材料信息*/}
                <div>
                    <p className="fullScreenTitle">材料信息</p>
                    <Form ref={this.materialsFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                        <Row>
                            {
                                this.state.uploadFileArray.map(item => (
                                    <Col xl={{span: 8}} lg={{span: 12}}>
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
                <PlannedDispositionForm onRef={ref => this.$PlannedDispositionForm = ref}/>
                <div className="FuscreenFooter">
                    <Button className="defaultBtn" onClick={this.props.goBack}>取消</Button>
                    <Button className="defaultBtn" loading={this.state.loading}
                            onClick={() => this.submitApply('save')}>保存</Button>
                    <Button className="goldBtn" loading={this.state.loading}
                            onClick={() => this.submitApply('submit')}>提交</Button>
                </div>
            </div>
        );
    }
}

export default CreditRightEdit;
