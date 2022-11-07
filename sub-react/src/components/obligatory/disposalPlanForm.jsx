/* 单户债权管理-新增/编辑-计划处置方案信息 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker, Select, message} from 'antd';
import '@/assets/css/public.scss';
import UploadFile from "@/components/common/uploadFile";
import styles from '@assets/css/apply.module.scss';
import {MinusCircleOutlined, PlusCircleOutlined} from "@ant-design/icons";
import * as API from '@/api/index';
import {filterQueryString} from '@/public/';
import moment from "moment";

let {TextArea} = Input;
let timer = null;

class DisposalPlanForm extends Component {
    editFormRef = React.createRef();
    state = {
        disposalMethodOptions: [//处置方式
            {label: '自营清收', value: '自营清收'},
            {label: '二次转让', value: '二次转让'},
            {label: '部分清收后转让', value: '部分清收后转让'}
        ],
        disposalTypeOptions: [//处置类型
            {label: '和解', value: '和解'},
            {label: '债权转让', value: '债权转让'},
            {label: '物权转让', value: '物权转让'},
            {label: '以物抵债', value: '以物抵债'},
            {label: '债权重组', value: '债权重组'},
            {label: '债转股', value: '债转股'},
            {label: '提请破产', value: '提请破产'},
            {label: '强制清算', value: '强制清算'},
            {label: '执行回款', value: '执行回款'},
            {label: '现金回收', value: '现金回收'}
        ],
        isFlag: [
            {label: '是', value: '1'},
            {label: '否', value: '0'}
        ],
        agentDisposalTag: false,
        agentApplyBasic: {
            agentCustomerNo: '',
            agentCustomerName: '',
            agentMethod: '',
            agentRate: '',
            agentAmount: '',
            agentFile: '',
            agentFileList: []
        },
        agentApplyList: [{
            agentCustomerNo: '',
            agentCustomerName: '',
            agentMethod: '',
            agentRate: '',
            agentAmount: '',
            agentFile: '',
            agentFileList: []
        }],
        agentMethodOptions: [//代理方式
            {label: '固定代理', value: '固定代理'},
            {label: '风险代理', value: '风险代理'},
            {label: '其他', value: '其他'}
        ],
        customerOptions: []
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        let obligorApplyWrapper = record.obligorApplyWrapper || {};
        let agentApplyList = record.agentApplyList || [];
        obligorApplyWrapper.planClearTime = obligorApplyWrapper.planClearTime && moment(obligorApplyWrapper.planClearTime, 'YYYY-MM-DD');
        if (obligorApplyWrapper.debtReport) {
            this.initUploadFile(record.debtReport, '$DebtReport');
        }
        if (obligorApplyWrapper.agentDisposalTag === '1') {
            agentApplyList.map(item => {
                return item.agentFileList = this.initUploadFile(item.agentFile, '', false);
            });
            this.setState({agentApplyList: agentApplyList});
        }
        this.editFormRef.current.setFieldsValue(record);
    };
    initUploadFile = (file, formName, isInit = true) => {
        let fileList = [];
        if (file) {
            (file.split(',') || []).map(item => fileList.push({name: filterQueryString(item), url: item}));
            if (isInit) {
                this[`${formName}`].initValues(fileList);
            }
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
    validatorNumber = (rule, value, callback) => {
        let reg = /^\d*(\.\d*)?$/;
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
        this.editFormRef.current.setFieldsValue({[formName]: fileList});
    };
    agentDisposalTagChange = (value) => {
        this.setState({agentDisposalTag: value === '1', agentApplyList: [this.state.agentApplyBasic]});
    };
    setSelectedRow = (e, i, type, field) => {
        let item = this.state[`${type}`];
        item[i][field] = e.target ? e.target.value : e.name;
        if (field === 'agentCustomerName') {
            item[i]['agentCustomerNo'] = e.customerNo;
        }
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
    customerSearch = (value) => {
        if (value) {
            clearTimeout(timer);
            timer = setTimeout(async () => {
                this.getOptions(value);
            }, 500);
        } else {
            this.setState({customerOptions: []});
        }
    };
    getOptions = (value) => {
        return API.POST(`/${API.ApiPath}/v1/customer/list`, {
            searchName: value,
            pageNum: 1,
            pageSize: 10
        }).then((res) => {
            if (res.code === '000000') {
                let options = [];
                let data = res.data || {};
                (data.listSearchDTOList || []).forEach((item) => {
                    options.push({
                        label: item.name,
                        value: item.customerNo,
                        info: item
                    });
                });
                this.setState({customerOptions: options});
            } else {
                this.setState({customerOptions: []});
                message.error(res.msg, 5);
            }
        });
    };
    tableUploadCallBack = (fileList, field, i) => {
        let item = this.state.agentApplyList;
        item[i][field] = fileList;
        this.setState({agentApplyList: item});
    };
    getFormValue = () => {
        let values = this.editFormRef.current.getFieldsValue();
        values.planClearTime = values.planClearTime && moment(values.planClearTime).format('YYYY-MM-DD');
        values.debtReport = values.debtReport && this.formatUploadFile(values.debtReport);
        let agentApplyList = this.state.agentApplyList.map(item => {
            return item.agentFile = this.formatUploadFile(item.agentFileList);
        });
        return {
            disposalPlan: values,
            agentApplyList: agentApplyList
        };
    };

    render() {
        let agentApplyList = [];
        this.state.agentApplyList.map((item, i) => agentApplyList.push(
            <tr key={i}>
                <td>{i + 1}</td>
                <td><Select showSearch defaultActiveFirstOption={false}
                            showArrow={false} filterOption={false}
                            options={this.state.customerOptions}
                            value={item.agentCustomerName}
                            className={`${styles.noneBorder} table-td-select`}
                            onSearch={this.customerSearch}
                            onChange={(value, option) => this.setSelectedRow(option, i, 'agentApplyList', 'agentCustomerName')}/>
                </td>
                <td><Select options={this.state.agentMethodOptions}
                            value={item.agentMethod}
                            style={{marginTop: '3px'}}
                            className={`${styles.noneBorder}  table-td-select`}
                            placeholder="请选择"
                            onChange={(value, option) => this.setSelectedRow(option, i, 'agentApplyList', 'agentMethod')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.agentRate}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'agentApplyList', 'agentRate')}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.agentAmount}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'agentApplyList', 'agentAmount')}/></td>
                <td><UploadFile fileList={item.agentFileList}
                                maxCount={10}
                                uploadCallBack={fileList => {
                                    this.tableUploadCallBack(fileList, 'agentFileList', i);
                                }}/></td>
                <td style={{width: '150px'}}>
                    <span><MinusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                               onClick={() => this.delSelectedRow(i, 'agentApplyList')}/></span>
                    {
                        i === 0 && <span style={{marginLeft: 10}}>
                            <PlusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                onClick={() => this.addTableRow(i, 'agentApply')}/></span>}
                </td>
            </tr>
        ));
        return (
            <div>
                <p className="fullScreenTitle">计划处置方案信息</p>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="计划清收时间" name="planClearTime">
                                <DatePicker format="YYYY-MM-DD"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="处置方式：" name="disposalMethod">
                                <Select options={this.state.disposalMethodOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="处置类型：" name="disposalType">
                                <Select options={this.state.disposalTypeOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="预计交易金额：" name="preTransAmount"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="是否代理处置：" name="agentDisposalTag">
                                <Select options={this.state.isFlag} onChange={this.agentDisposalTagChange}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="尽调报告" name="debtReport">
                                <UploadFile onRef={ref => this.$DebtReport = ref}
                                            maxCount={10}
                                            uploadCallBack={fileList => {
                                                this.uploadCallBack(fileList, 'debtReport');
                                            }}/>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item label="处置方案：" name="disposalPlan" className="textareaForm">
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                {
                    this.state.agentDisposalTag &&
                    <div>
                        <p className="fullScreenTitle">代理信息</p>
                        <table className={styles.tableStyle}>
                            <tbody>
                            <tr className={styles.titleLine}>
                                <td className={styles.leftBord}>序号</td>
                                <td className={styles.leftBord}>代理机构</td>
                                <td className={styles.leftBord}>代理方式</td>
                                <td className={styles.leftBord}>代理费率（%）</td>
                                <td className={styles.leftBord}>代理金额（元）</td>
                                <td className={styles.leftBord}>委托代理协议</td>
                                <td>操作</td>
                            </tr>
                            {agentApplyList}
                            </tbody>
                        </table>
                    </div>
                }
            </div>
        );
    }
}

export default DisposalPlanForm;
