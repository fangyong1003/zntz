/* 担保品管理-新增/编辑/信息变更 */
import React, {Component} from 'react';
import {message, Button, Form, Row, Col, Select, Input} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import CollateralList from "@/components/warrant/collateralList";
import GuaranteeList from "@/components/warrant/guaranteeList";

let {TextArea} = Input;
let timer = null;

class WarrantEdit extends Component {
    basicFormRef = React.createRef();
    materialsFormRef = React.createRef();
    applyRemarkFormRef = React.createRef();
    state = {
        warrantWrapper: {},
        modalType: '',
        operationType: 'ADD',
        assetPackageOptions: [],
        obligorOptions: [],
        loading: false
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (modalType, record) => {
        this.setState({
            record: record || {},
            modalType: modalType
        }, () => {
            if (modalType === 'add') {
                this.$CollateralList.initColumns();
                this.$GuaranteeList.initColumns();
            } else {
                let warrantWrapper = record.mainApplyWrapper || record.warrantWrapper || {};
                let operationType = modalType === 'update' ? 'UPDATE' : warrantWrapper.operationType;
                this.setState({operationType: operationType, warrantWrapper: warrantWrapper});
                this.basicFormRef.current.setFieldsValue({
                    warrantNo: warrantWrapper.warrantNo,
                    assetsNo: warrantWrapper.assetsNo,
                    assetsName: warrantWrapper.assetsName,
                    obligorNo: warrantWrapper.obligorNo,
                    obligorName: warrantWrapper.obligorName
                });
                this.$CollateralList.init(record);
                this.$GuaranteeList.init(record);
                this.applyRemarkFormRef && this.applyRemarkFormRef.current.setFieldsValue({applyRemark: warrantWrapper.applyRemark});
            }
        });
    };
    selectSearch = (value, type) => {
        if (value) {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (type === 'assetsName') {
                    this.getAssetPackageOption(value);
                } else if (type === 'obligorName') {
                    let assetsNo = this.basicFormRef.current.getFieldValue('assetsNo');
                    if (!assetsNo) {
                        this.basicFormRef.current.validateFields(['assetsName']);
                    } else {
                        this.getObligorOption(value);
                    }
                }
            }, 500);
        } else {
            if (type === 'assetsName') {
                this.setState({assetPackageOptions: []});
                this.basicFormRef.current.setFieldsValue({
                    obligorNo: '',
                    obligorName: ''
                });
            } else if (type === 'obligorName') {
                this.setState({obligorOptions: []});
            }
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
    getObligorOption = (value) => {
        return API.POST(`/${API.ApiPath}/v1/obligor/list`, {
            assetsNo: this.basicFormRef.current.getFieldValue('assetsNo'),
            searchName: value,
            pageNum: 1,
            pageSize: 10
        }).then((res) => {
            if (res.code === '000000') {
                let obligorOptions = [];
                let data = res.data || {};
                (data.list || []).forEach((item) => {
                    obligorOptions.push({
                        label: item.obligorName,
                        value: item.obligorNo,
                        info: item
                    });
                });
                this.setState({obligorOptions: obligorOptions});
            } else {
                this.setState({obligorOptions: []});
                message.error(res.msg);
            }
        });
    };
    selectChange = (value, option, type) => {
        option = option.info;
        if (value) {
            if (type === 'assetsName') {
                this.setState({obligorOptions: []});
                this.basicFormRef.current.setFieldsValue({
                    assetsNo: option.assetsNo,
                    assetsName: option.assetsName,
                    gorNo: '',
                    obligorName: ''
                });
            } else if (type === 'obligorName') {
                this.basicFormRef.current.setFieldsValue({
                    obligorNo: option.obligorNo,
                    obligorName: option.obligorName
                });
            }
        }
    };
    submitApply = async (type) => {
        try {
            if (type === "save") {
                await this.basicFormRef.current.validateFields();
            } else if (type === "submit") {
                await this.basicFormRef.current.validateFields();
                await this.applyRemarkFormRef.current.validateFields();
            }
        } catch (e) {
            console.log(e);
            return;
        }
        let params = Object.assign({operationType: this.state.operationType},
            this.basicFormRef.current.getFieldsValue(true),
            this.applyRemarkFormRef.current.getFieldsValue()
        );
        if (this.state.modalType === 'edit') {
            params.id = this.state.warrantWrapper.id;
        }
        params.collateralList = this.$CollateralList.state.dataList;
        params.guaranteeList = this.$GuaranteeList.state.dataList;
        this.setState({loading: true});
        this.submit(type, params);
    };
    submit = (type, values) => {
        let params = JSON.parse(JSON.stringify(values));
        let url;
        if (type === "save") {
            url = `/${API.ApiPath}/v1/obligor/warrant/apply/save`;
        } else {
            url = `/${API.ApiPath}/v1/obligor/warrant/apply/submit`;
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

    render() {
        return (
            <div className="fullScreenModal">
                <p className="fullScreenTitle">债务人信息</p>
                <Form ref={this.basicFormRef} labelWrap className="common_formStyle" labelCol={{flex: '100px'}}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="所属资产包：" name="assetsName"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <Select showSearch defaultActiveFirstOption={false}
                                        showArrow={false} filterOption={false}
                                        options={this.state.assetPackageOptions}
                                        onSearch={value => this.selectSearch(value, 'assetsName')}
                                        onChange={(value, option) => this.selectChange(value, option, 'assetsName')}
                                        disabled={this.state.modalType !== 'add'}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="所属债务人：" name="obligorName"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <Select showSearch defaultActiveFirstOption={false}
                                        showArrow={false} filterOption={false}
                                        options={this.state.obligorOptions}
                                        onSearch={value => this.selectSearch(value, 'obligorName')}
                                        onChange={(value, option) => this.selectChange(value, option, 'obligorName')}
                                        disabled={this.state.modalType === 'update'}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                {/*抵质押信息*/}
                <CollateralList onRef={ref => this.$CollateralList = ref} showType="edit"/>
                {/*担保人信息*/}
                <GuaranteeList onRef={ref => this.$GuaranteeList = ref} showType="edit"/>
                <Form ref={this.applyRemarkFormRef} labelWrap className="common_formStyle" labelCol={{flex: '100px'}}
                      style={{margin: '20px 0'}}>
                    <Row>
                        <Col span={24}>
                            <Form.Item label="申请说明：" name="applyRemark" className="textareaForm marginC"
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

export default WarrantEdit;
