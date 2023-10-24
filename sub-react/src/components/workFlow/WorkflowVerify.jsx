import React, { Component } from 'react'
import { Row, Col, message, Button, Radio, Form, Input, Upload, Select, Checkbox } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import * as API from '@api/index'
import '@assets/css/public.scss'
const { Option } = Select;
const { TextArea } = Input;
export default class WorkflowVerify extends Component {
    formRef = React.createRef()
    state = {
        workflowData: '',
        fileList: [],
        employeeOptions:[],
        verifyTypeValue: '',
    }
    UNSAFE_componentWillMount() {
    }
    componentDidMount() {
        this.props.onRef(this)
    }

    getWorkflowData = (workflowData) => {
        this.setState({
            fileList: [],
            verifyTypeValue: '',
            workflowData: workflowData
        })
    }
    getEmployee = async record => {
    	API.POST(`/common/sys/v1/operator/list`,{nameOrPhoneNum:record}).then(res=>{
            if(res.code==='000000'){
                let options = [];
                let data = res.data || {};
                (data.list || []).forEach((item) => {
                    options.push({
                        label: `${item.name}【${item.roleName}】`,
                        value: item.operatorNo,
                        info: item
                    });
                });
                this.setState({employeeOptions: options});
    		}else{
                this.setState({
                    employeeOptions:[],
                })
    			message.error(res.msg)
    		}
    	})
    }


    // selectChange = (value, option,keys) => {
    //     option = option.info;
    //     if (value) {
    //         this.formRef.current.setFieldsValue({ ["fileVal"+(()=>keys)()]:option.operatorNo})
    //     }
    // };
    submitForm = async () => {
        const { workflowData } = this.state;
        const values = await this.formRef.current.validateFields();
        //组装数据
        let formData = {
            projectPermissionRange: values.projectPermissionRange,
            taskId: workflowData.taskId,
            backTaskKey: values.backTaskKey,
            taskResult: values.taskResult,
            procInstId: workflowData.procInstId,
            remark: values.remark,
            turnBackToApplicant: values.backTaskKey == 'applyStart' ? 1 : 0,
            executeInfoParams: [],
            params: undefined,
        };
        for (let objKey in values) {
            if (objKey.includes('fileVal')) {//如果是附件
                if (Array.isArray(values[objKey])) {//值数组
                    formData.executeInfoParams.push({
                        code: objKey ? objKey.replace('fileVal', '') : '',
                        dataVal: values[objKey] ? values[objKey].join(',') : '',
                        dataName: '',
                    })
                } else {//值非数组
                    let dataVals = values[objKey] ? values[objKey] : ''
                    let newDataVal = [];
                    if (Array.isArray(dataVals.fileList) && dataVals.fileList.length > 0) {
                        (dataVals.fileList || []).forEach(item => {
                            newDataVal.push(item.response.data.url)
                        });
                    } else {
                        newDataVal.push(dataVals)
                    }
                    formData.executeInfoParams.push({
                        code: objKey ? objKey.replace('fileVal', '') : '',
                        dataVal: newDataVal ? newDataVal.join(',') : '',
                        dataName: '',
                    })
                }
            }
            if (objKey.includes('params')) {//如果是出口条件
                let paramsKey = objKey ? objKey.replace('params', '') : '';
                let paramsVal = values[objKey];
                let paramsObj = {};
                paramsObj[paramsKey] = paramsVal;
                formData.params = paramsObj;
            }
        }
        (formData.executeInfoParams || []).forEach((element, index) => {
            let matchItem = (workflowData.formElementList || []).find(item => element.code == item.code)
            formData.executeInfoParams[index].dataName = matchItem.dataName;
        });
        return formData
    }
    verifyTypeChange = e => {
        this.setState({
            verifyTypeValue: e.target.value,
        })
    };
    
    render() {
        const { workflowData } = this.state;
        const layout = {
            labelCol: { span: 2 },
            wrapperCol: { span: 21 },
        };
        const fileChange = (info, fatherIndex) => {
            let newFileList = JSON.parse(JSON.stringify(this.state.fileList));
            if (info.file.status === 'error') {
                message.error('上传失败')
                info.fileList.pop();
            } else if (info.file.status === 'done') {
                if (info.file.response.code != '000000') {
                    message.error(info.file.response.msg)
                    info.fileList.pop();
                    newFileList[fatherIndex] = info.fileList;
                } else {
                    newFileList[fatherIndex] = info.fileList;
                }
            } else if (info.file.status === 'removed') {
                newFileList[fatherIndex] = info.fileList;
            } else if (info.file.status === 'uploading') {
                newFileList[fatherIndex] = info.fileList;
            }
            this.setState({ fileList: [...newFileList] });
        }
        return (
            <div>
                <div className="titlepp" style={{ marginTop: '20px' }}> {workflowData.taskName}</div>
                <Form {...layout} ref={this.formRef} name="searchform" onFinish={this.submitForm} className="common_formStyle">
                    {/* {
                        workflowData.businessCode=='SUMMARY_APPROVAL'?null://表决汇总无需审批意见
                        <Row>
                            <Col span={24}>
                                <Form.Item label="审批意见：" name="taskResult" rules={[{ required: true, message: '审批意见不能为空' }]}>
                                    <Radio.Group onChange={this.verifyTypeChange} className="goldRadio">
                                        {
                                            (workflowData.executePermissionList || []).map(item=><Radio value={item.code} key={item.code}>{item.name}</Radio>)
                                        }
                                    </Radio.Group>
                                </Form.Item>
                            </Col>
                        </Row>
                    } */}
                    {/* 项目审批且是否上报控股 特殊节点处理 */}
                    {
                        (workflowData.type == 'PROJECT_APPROVAL' || workflowData.type == 'PROJECT_ALLOTMENT') && workflowData.businessCode == 'SECRETARY_APPROVAL' ?
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="是否上报控股：" name="projectPermissionRange" rules={(this.state.verifyTypeValue == 'NOT_PASS' || this.state.verifyTypeValue == 'GO_BACK') ? null : [{ required: true, message: '是否上报控股不能为空' }]}>
                                        <Select >
                                            <Option value="TZ_RANGE">董事长权限范围内，无须后续流转</Option>
                                            <Option value="JT_RANGE">控股集团前置审批后报股东会审议</Option>
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row> : null
                    }
                    {
                        (workflowData.formElementList || []).map((itemData, fatherIndex) => {
                            switch (itemData.dataType) {
                                case 'text':
                                    return (
                                        <Row>
                                            <Col span={24}>
                                                <Form.Item label={`${itemData.dataName}：`} name={`fileVal${itemData.code}`} rules={this.state.verifyTypeValue == 'reject' || this.state.verifyTypeValue == 'back' || itemData.mandatory ? null : [{ required: true, message: `${itemData.dataName}不能为空` }]}>
                                                    <Input />
                                                </Form.Item>
                                            </Col>
                                        </Row>)
                                case 'num':
                                    return (
                                        <Row>
                                            <Col span={24}>
                                                <Form.Item label={`${itemData.dataName}：`} name={`fileVal${itemData.code}`} rules={this.state.verifyTypeValue == 'reject' || this.state.verifyTypeValue == 'back' || itemData.mandatory ? null : [{ required: true, message: `${itemData.dataName}不能为空` }]}>
                                                    <Input />
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                    )
                                case 'dropbox':
                                    return (
                                        <Row>
                                            <Col span={24}>
                                                <Form.Item label={`${itemData.dataName}：`} name={`fileVal${itemData.code}`} rules={this.state.verifyTypeValue == 'reject' || this.state.verifyTypeValue == 'back' || itemData.mandatory ? null : [{ required: true, message: `${itemData.dataName}不能为空` }]}>
                                                    <Select allowClear={true}>
                                                        {
                                                            itemData.allowValues ?
                                                                (itemData.allowValues || []).map(item => <Option value={item} key={item}>{item}</Option>) : null
                                                        }
                                                    </Select>
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                    )
                                case 'employee':
                                    return (
                                        <Row>
                                            <Col span={24}>
                                                <Form.Item  label={`${itemData.dataName}：`} name={`fileVal${itemData.code}`} rules={this.state.verifyTypeValue == 'reject' || this.state.verifyTypeValue == 'back' || itemData.mandatory ? null : [{ required: true, message: `${itemData.dataName}不能为空` }]}>
                                                    <Select showSearch defaultActiveFirstOption={false}
                                                        showArrow={false} filterOption={false}
                                                        options={this.state.employeeOptions}
                                                        onSearch={value => this.getEmployee(value)}
                                                      />
                                                    {/*onChange={(value, option) => this.selectChange(value, option,itemData.code)}*/}
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                    )
                                case 'checkbox':
                                    return (
                                        <Row>
                                            <Col span={24}>
                                                <Form.Item label={`${itemData.dataName}：`} name={`fileVal${itemData.code}`} rules={this.state.verifyTypeValue == 'reject' || this.state.verifyTypeValue == 'back' || itemData.mandatory ? null : [{ required: true, message: `${itemData.dataName}不能为空` }]}>
                                                    <Checkbox.Group className="goldCheckBox">
                                                        {
                                                            itemData.allowValues ?
                                                                (itemData.allowValues || []).map(item => <Checkbox value={item} key={item}>{item}</Checkbox>) : null
                                                        }
                                                    </Checkbox.Group>
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                    )
                                case 'radiobutton':
                                    return (
                                        <Row>
                                            <Col span={24}>
                                                <Form.Item label={`${itemData.dataName}：`} name={`fileVal${itemData.code}`} rules={this.state.verifyTypeValue == 'reject' || this.state.verifyTypeValue == 'back' || itemData.mandatory ? null : [{ required: true, message: `${itemData.dataName}不能为空` }]}>
                                                    <Radio.Group className="goldRadio">
                                                        {
                                                            itemData.allowValues ?
                                                                (itemData.allowValues || []).map(item => <Radio value={item} key={item}>{item}</Radio>) : null
                                                        }
                                                    </Radio.Group>
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                    )
                                case 'file':
                                    return (
                                        <Row>
                                            <Col span={24}>
                                                <Form.Item label={`${itemData.dataName}：`} name={`fileVal${itemData.code}`} rules={(this.state.verifyTypeValue == 'reject' || this.state.verifyTypeValue == 'back' || itemData.mandatory) ? null : [{ required: true, message: `${itemData.dataName}不能为空` }]}>
                                                    <Upload action={`/${API.ApiPath}/v1/upload/file`} onChange={(...arg) => { fileChange(...arg, fatherIndex) }} fileList={this.state.fileList[fatherIndex]}>
                                                        <Button className="defaultBtn" style={{ height: '30px', lineHeight: '20px' }}><UploadOutlined />上传文件</Button>
                                                    </Upload>
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                    )
                            }
                        })
                    }
                    {
                        this.state.verifyTypeValue == 'back' ?
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="退回：" name="backTaskKey" rules={[{ required: true, message: '退回节点不能为空' }]}>
                                        <Select allowClear={true}>
                                            {
                                                (workflowData.turnBackList || []).map(item => <Option value={item.taskKey} key={item.taskKey}>{item.taskName}</Option>)
                                            }
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row> : null
                    }
                    {
                        (workflowData.taskExitSimpleInfoList || []).map((item, index) =>
                            <Row key={index}>
                                <Col span={24}>
                                    <Form.Item label={`${item.conditionName}：`} name={`params${item.code}`} rules={(this.state.verifyTypeValue == 'NOT_PASS' || this.state.verifyTypeValue == 'GO_BACK') ? null : [{ required: true, message: `${item.conditionName}不能为空` }]}>
                                        <Select allowClear={true}>
                                            {
                                                item.conditionTarget ?
                                                    (item.conditionTarget.split(',') || []).map(elements => <Option value={elements.code} key={elements}>{elements}</Option>) : null
                                            }
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row>
                        )
                    }
                    <Row>
                        <Col span={24}>
                            <Form.Item label="备注：" name="remark" className="textareaForm">
                                <TextArea autoSize={{ minRows: 5, maxRows: 100 }} placeholder="请输入备注" style={{ width: '100%' }} showCount />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </div>
        )
    }
}
