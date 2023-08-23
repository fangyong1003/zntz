/*文件上传*/
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import * as API from '@/api/index';
import {Button, message, Upload} from "antd";
import {UploadOutlined} from "@ant-design/icons";

class UploadFile extends Component {
    state = {
        accept: this.props.accept || '',
        fileList: []
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    initValues = (fileList) => {
        this.setState({fileList: fileList});
    };
    fileChange = (info) => {
        let newFileList = [...info.fileList];
        if (info.file.status === 'done') {
            if (info.file.response.code === '000000') {
                message.success(`${info.file.name}上传成功`);
                newFileList = newFileList.map(file => {
                    if (file.response && file.response.data) {
                        file = file.response.data;
                    }
                    return file;
                });
            } else {
                newFileList.pop();
                message.error(`${info.file.response.msg} 上传失败`);
            }
        } else if (info.file.status === 'error') {
            newFileList.pop();
            message.error(`${info.file.name} 上传失败`);
        } else if (info.file.status === "removed") {
            message.warning(`${info.file.name}已删除`);
        }
        if (!this.props.fileList) {
            this.setState({fileList: newFileList});
        }
        this.props.uploadCallBack(newFileList);
    };
    beforeUpload = (file) => {
        let fileSuffix = file.name.substring(file.name.lastIndexOf('.'));
        let isSpecifyFileType = this.state.accept === '' || this.state.accept.includes(fileSuffix);
        if (!isSpecifyFileType) {
            message.error('上传文件类型不支持');
        }
        let fileList = this.props.fileList ? this.props.fileList : this.state.fileList
        let fileCount = true
        if (this.props.maxCount && this.props.maxCount > 1) {
            fileCount = fileList.length < this.props.maxCount;
            if (!fileCount) {
                message.info(`最多上传${this.props.maxCount}个文件`);
            }
        }
        return (isSpecifyFileType && fileCount) || Upload.LIST_IGNORE;
    };

    render() {
        let action = this.props.action || `/${API.ApiPath}/v1/upload/file`;
        let remark = this.props.remark || '';
        return (
            <Upload action={action} multiple={this.props.multiple || true}
                    defaultFileList={this.props.defaultFileList}
                    fileList={this.props.fileList || this.state.fileList}
                    maxCount={this.props.maxCount}
                    accept={this.state.accept}
                    onChange={this.props.fileChange || this.fileChange}
                    beforeUpload={this.props.beforeUpload || this.beforeUpload}>
                <Button className="defaultBtn" style={{
                    height: '30px',
                    lineHeight: '20px',
                    padding: '0 5px',
                    marginBottom: '6px',
                    display: 'block'
                }}><UploadOutlined/>{this.props.btnName || `上传文件`}</Button>
                <span style={{
                    fontSize: '12px',
                    color: '#8C8C8C'
                }}>{remark}</span>
            </Upload>
        );
    }
}

export default UploadFile;
