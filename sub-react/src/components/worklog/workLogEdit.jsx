/* 我的日志-新增/编辑 */
import React, {Component} from 'react';
import {message, Button, Form, Row, Col, Input, DatePicker, Select} from 'antd';
import * as API from '@/api/index';
import {filterQueryString} from '@public/';
import '@/assets/css/public.scss';
import moment from 'moment';
import UploadFile from "@/components/common/uploadFile";

let {TextArea} = Input;

let timer = null;

class WorkLogEdit extends Component {
    basicFormRef = React.createRef();
    editFormRef = React.createRef();
    state = {
        record: {},
        modalType: 'add',
        operationTypeOptions: [//日志类型
            {label: '工作日志', value: 'LOG'},
            {label: '工作简报', value: 'BRIEFING'}
        ],
        operationType: 'LOG',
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
            modalType: modalType,
            operationType: modalType === 'add' ? 'LOG' : record.operationType
        }, () => {
            let userInfo = JSON.parse(window.localStorage.getItem('user'));
            let basicParams = {
                operationType: 'LOG',
                applyOperatorId: userInfo.id,
                applyOperatorName: userInfo.name,
                updateTime: moment(new Date(), 'YYYY-MM-DD')
            };
            if (modalType !== 'add') {
                basicParams = Object.assign(basicParams, {
                    id: record.id,
                    operationType: record.operationType,
                    assetsNo: record.assetsNo,
                    assetsName: record.assetsName
                });
                if (record.operationType === 'LOG') {
                    basicParams.obligorNo = record.obligorNo;
                    basicParams.obligorName = record.obligorName;
                } else if (record.operationType === 'BRIEFING') {
                    record.workFile = this.initUploadFile(record.workFile, '$WorkFile');
                }
                this.editFormRef.current.setFieldsValue(record);
            }
            this.basicFormRef.current.setFieldsValue(basicParams);
        });
    };
    operationTypeChange = (value) => {
        this.setState({operationType: value});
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
                this.setState({assetPackageOptions: [], obligorOptions: []});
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
                    obligorNo: '',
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
        if (type === "submit") {
            try {
                await this.basicFormRef.current.validateFields();
            } catch (e) {
                console.log(e);
                return;
            }
        }
        this.setState({loading: true});
        let basicValue = this.basicFormRef.current.getFieldsValue(true);
        let extraValue = this.editFormRef.current.getFieldsValue();
        this.submit(type, Object.assign(basicValue, extraValue));
    };
    submit = (type, values) => {
        let params = JSON.parse(JSON.stringify(values));
        params.updateTime = params.updateTime ? moment(params.updateTime).format('YYYY-MM-DD') : '';
        if (params.operationType === 'BRIEFING') {
            params.workFile = this.formatUploadFile(params.workFile);
        }
        let url = '';
        if (type === "save") {
            url = `/${API.ApiPath}/v1/work/log/apply/save`;
        } else {
            url = `/${API.ApiPath}/v1/work/log/apply/submit`;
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
    uploadCallBack = (fileList, formName) => {
        this.editFormRef.current.setFieldsValue({[formName]: fileList});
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
            <div className="fullScreenModal">
                <p className="fullScreenTitle">基本信息</p>
                <Form ref={this.basicFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="日志类型：" name="operationType" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.operationTypeOptions}
                                        onChange={this.operationTypeChange}
                                        disabled={this.state.modalType !== 'add'}/>
                            </Form.Item>
                        </Col>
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
                        {
                            this.state.operationType === 'LOG' &&
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="所属债务人：" name="obligorName"
                                           rules={[{required: true, message: '不能为空'}]}>
                                    <Select showSearch defaultActiveFirstOption={false}
                                            showArrow={false} filterOption={false}
                                            options={this.state.obligorOptions}
                                            onSearch={value => this.selectSearch(value, 'obligorName')}
                                            onChange={(value, option) => this.selectChange(value, option, 'obligorName')}
                                            disabled={this.state.modalType !== 'add'}/>
                                </Form.Item>
                            </Col>
                        }
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="更新人：" name="applyOperatorName">
                                <Input placeholder="请输入" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="更新时间" name="updateTime">
                                <DatePicker format="YYYY-MM-DD" disabled/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                {
                    this.state.operationType === 'LOG' ?
                        <div>
                            <p className="fullScreenTitle">日志内容</p>
                            <Form ref={this.editFormRef} labelWrap className="common_formStyle"
                                  labelCol={{flex: '140px'}}>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="内容：" name="content" className="textareaForm marginC">
                                            <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                      maxLength={1000} showCount/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={24}>
                                        <Form.Item label="难点：" name="difficulty" className="textareaForm marginC">
                                            <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                      maxLength={1000} showCount/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={24}>
                                        <Form.Item label="下一步计划：" name="nextPlan" className="textareaForm marginC">
                                            <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                      maxLength={1000} showCount/>
                                        </Form.Item>
                                    </Col><Col span={24}>
                                    <Form.Item label="备注：" name="remark" className="textareaForm marginC">
                                        <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                  maxLength={1000} showCount/>
                                    </Form.Item>
                                </Col>

                                </Row>
                            </Form>
                        </div> :
                        <div>
                            <p className="fullScreenTitle">简报内容</p>
                            <Form ref={this.editFormRef} labelWrap className="common_formStyle"
                                  labelCol={{flex: '140px'}}>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="工作简报" name="workFile">
                                            <UploadFile onRef={ref => this.$WorkFile = ref}
                                                        maxCount={10}
                                                        uploadCallBack={fileList => {
                                                            this.uploadCallBack(fileList, 'workFile');
                                                        }}/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={24}>
                                        <Form.Item label="备注：" name="remark" className="textareaForm marginC">
                                            <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                      maxLength={1000} showCount/>
                                        </Form.Item>
                                    </Col>
                                </Row>
                            </Form>
                        </div>
                }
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

export default WorkLogEdit;
