import React, {Component} from 'react'
import {Col, Button, Form, Input, message, Select, Upload, DatePicker } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import * as API from '@api/index'
import '@assets/css/public.scss';
const { Option } = Select;
const { TextArea } = Input;
export default class PledgeEdit extends Component{
    state={
        curOption:[],
        curOptions:[],
        curOptionss:[],
        registerOption:[
            {
                label:'是',
                value:'1'
            },
            {
                label:'否',
                value:'0'
            },
        ],
        assessmentOption:[],
        pledgeTypeOption:[],
        pledgeOption:[],
        fileList1:[],
        fileList2:[],
        fileList3:[],
        fileList4:[],
        isRequired:true,
        assRequired:false,
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    resetVal = () => {
        this.setState({
            curOption:[],
            curOptions:[],
            curOptionss:[],
            fileList1:[],
            fileList2:[],
            fileList3:[],
            fileList4:[],
            isRequired:true,
            assRequired:false,
        })
    }
    assMethodChange = value => {
        let booleanVal = false;
        if(value=='INTERNAL_REVIEW'){
            booleanVal = false;
        }else if(value=='EXTERNAL_REVIEW'){
            booleanVal = true;
        }
        this.setState({
            assRequired:booleanVal
        })
    }
    registerTagChange = async value => {
        const values = await this.props.setFormVal.current.getFieldsValue();
        values.registerNo = '';
        await this.props.setFormVal.current.setFieldsValue(values);
        let checkVal = true;
        if(value=='1'){
            checkVal = true;
        }else if(value=='0'){
            checkVal = false;
        }
        this.setState({
            isRequired:checkVal,
        })
    }
    getPledgeMethod = () => {//抵押方式
		API.GET(`/${API.ApiPath}/v1/warrant/method/list`,{warrantType:'PLEDGE'}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    pledgeOption:res.data||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    pledgeOption:[],
                })
			}
		})
    }
    getPledgeType = () => {//质物类型
		API.GET(`/${API.ApiPath}/v1/warrant/pledge/type/list`).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    pledgeTypeOption:res.data||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    pledgeTypeOption:[],
                })
			}
		})
    }
    getAssessment = () => {//评估方式
		API.GET(`/${API.ApiPath}/v1/warrant/assessment/method/list`).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    assessmentOption:res.data||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    assessmentOption:[],
                })
			}
		})
    }
    curChange = async value => {//出质人改变
        API.GET(`/${API.ApiPath}/v1/customer/view`,{customerNo:value}).then(async res=>{
            if(res.code=='000000'){
                // 客户证件号
                await this.props.setFormVal.current.setFieldsValue({customerCardNo:res.data.certNumber})
			}else{
                message.error(res.msg);
			}
		})
    }
    getCurOption = async (value,type) => {//融资方模糊搜索
        API.POST(`/${API.ApiPath}/v1/customer/list`,{
            searchName:value,
            type:'',
            pageSize:10,
            pageNum:1,
        }).then(res=>{
            if(res.code=='000000'){
                let arr,arrs,landArr;
                if(type==1){//出质人
                    arr = res.data.listSearchDTOList||[];
                }else if(type==2){//质权人
                    arrs = res.data.listSearchDTOList||[];
                } else if(type==3){//债务人
                    landArr = res.data.listSearchDTOList || [];
                }
                this.setState({
                    curOption:arr,
                    curOptions:arrs,
                    curOptionss:landArr,
                })
            }else{
                message.error(res.msg);
            }
        })
    }
    render(){
        const fileChange1 = info => {
            if(info.file.status!='uploading'){
                if(info.file.response.code=='000000'){
                    this.setState({
                        fileList1:info.fileList,
                    })
                }else{
                    message.error('上传失败')
                    info.fileList.pop();
                    this.setState({
                        fileList1:info.fileList,
                    })
                }
            }else if(info.file.status=='error'){
                info.fileList.pop();
                this.setState({
                    fileList:info.fileList,
                })
                message.error('上传失败')
            }
        }
        const fileChange2 = info => {
            if(info.file.status!='uploading'){
                if(info.file.response.code=='000000'){
                    this.setState({
                        fileList2:info.fileList,
                    })
                }else{
                    message.error('上传失败')
                    info.fileList.pop();
                    this.setState({
                        fileList2:info.fileList,
                    })
                }
            }else if(info.file.status=='error'){
                info.fileList.pop();
                this.setState({
                    fileList2:info.fileList,
                })
                message.error('上传失败')
            }
        }
        const fileChange3 = info => {
            if(info.file.status!='uploading'){
                if(info.file.response.code=='000000'){
                    this.setState({
                        fileList3:info.fileList,
                    })
                }else{
                    message.error('上传失败')
                    info.fileList.pop();
                    this.setState({
                        fileList3:info.fileList,
                    })
                }
            }else if(info.file.status=='error'){
                info.fileList.pop();
                this.setState({
                    fileList3:info.fileList,
                })
                message.error('上传失败')
            }
        }
        const fileChange4 = info => {
            if(info.file.status!='uploading'){
                if(info.file.response.code=='000000'){
                    this.setState({
                        fileList4:info.fileList,
                    })
                }else{
                    message.error('上传失败')
                    info.fileList.pop();
                    this.setState({
                        fileList4:info.fileList,
                    })
                }
            }else if(info.file.status=='error'){
                info.fileList.pop();
                this.setState({
                    fileList4:info.fileList,
                })
                message.error('上传失败')
            }
        }
        const handlePreview = async file => {
            window.open(file.response.data.url)
        };
        return(
            <>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="出质人名称：" name="customerNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,1)} onChange={this.curChange}>
                            {
                                (this.state.curOption||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="出质人证件号：" name="customerCardNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质押方式：" name="warrantMethod" rules={[{ required: true, message: '不能为空' }]}>
                        <Select>
                            {
                                (this.state.pledgeOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质押合同编号：" name="contractNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质权人：" name="creditorCustomerNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,2)}>
                            {
                                (this.state.curOptions||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债务人：" name="debtorCustomerNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,3)}>
                            {
                                (this.state.curOptionss||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质物类型：" name="pledgeType" rules={[{ required: true, message: '不能为空' }]}>
                        <Select>
                            {
                                (this.state.pledgeTypeOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="评估方式：" name="assessmentMethod" rules={[{ required: true, message: '不能为空' }]}>
                        <Select onChange={this.assMethodChange}>
                            {
                                (this.state.assessmentOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="评估价值：" name="assessmentAmount" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入" suffix="元"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债权数额：" name="amount" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入" suffix="元"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债权起日：" name="startTime" rules={[{ required: true, message: '不能为空' }]}>
                        <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债权止日：" name="endTime" rules={[{ required: true, message: '不能为空' }]}>
                        <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质押登记：" name="registerTag" rules={[{ required: true, message: '不能为空' }]}>
                        <Select onChange={this.registerTagChange}>
                            {
                                (this.state.registerOption||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                {
                    this.state.isRequired==true?
                    <Col xl={{span:8}} lg={{span:12}}>
                        <Form.Item label="质押登记号：" name="registerNo" rules={this.state.isRequired==true?[{ required: true, message: '不能为空' }]:null}>
                            <Input placeholder="请输入"/>
                        </Form.Item>
                    </Col>:null
                }
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质押合同：" name="contractFile" rules={[{ required: true, message: '不能为空' }]}>
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList1} onChange={fileChange1} onPreview={handlePreview} multiple maxCount={10}>
                            <Button className="defaultBtn"><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="评估报告：" name="assessmentReport" rules={this.state.assRequired==true?[{ required: true, message: '不能为空' }]:null}>
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList2} onChange={fileChange2} onPreview={handlePreview} multiple maxCount={10}>
                            <Button className="defaultBtn"><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质押登记证明：" name="registerReport">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList3} onChange={fileChange3} onPreview={handlePreview} multiple maxCount={10}>
                            <Button className="defaultBtn"><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="其他：" name="otherReport">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList4} onChange={fileChange4} onPreview={handlePreview} multiple maxCount={10}>
                            <Button className="defaultBtn"><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col span={24}>
                    <Form.Item label="备注：" name="remark"  className="textareaForm">
                        <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入备注" maxLength={200} showCount/>
                    </Form.Item>
                </Col>
            </>
        )
    }
}