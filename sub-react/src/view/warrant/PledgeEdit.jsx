import React, {Component} from 'react'
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, Tabs, message, Select, Upload, DatePicker } from 'antd';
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
                value:1
            },
            {
                label:'否',
                value:0
            },
        ],
        assessmentOption:[],
        pledgeTypeOption:[],
        pledgeOption:[],

    }
    UNSAFE_componentWillMount(){
        this.getAssessment();
        this.getPledgeType();
        this.getPledgeMethod();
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
    getCurOption = async (value,type) => {//融资方模糊搜索
        API.POST(`/${API.ApiPath}/v1/customer/list`,{
            searchName:value,
            type:'',
            pageSize:10,
            pageNum:1,
        }).then(res=>{
            if(res.code=='000000'){
                let arr,arrs,landArr;
                if(type==1){//抵押权人
                    arr = res.data.listSearchDTOList||[];
                }else if(type==2){//抵押人
                    arrs = res.data.listSearchDTOList||[];
                } else if(type==3){//土地使用权人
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
        const fileChange = info => {
            if(info.file.status!='uploading'){
                if(info.file.response.code=='000000'){
                    this.setState({
                        dueDiligenceFileList:info.fileList,
                    })
                }else{
                    info.fileList.pop();
                    this.setState({
                        dueDiligenceFileList:info.fileList,
                    })
                }
            }
        }
        const handlePreview = async file => {
            let src = file.url;
            if(!src){
              src = await new Promise(resolve => {
                const reader = new FileReader();
                reader.readAsDataURL(file.originFileObj);
                reader.onload = () => resolve(reader.result);
              });
            }
            const image = new Image();
            image.src = src;
            const imgWindow = window.open(src);
            imgWindow.document.write(image.outerHTML);
        };
        return(
            <>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="出质人名称：">
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,1)}>
                            {
                                (this.state.curOption||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="出质人证件号：">
                        <Input placeholder="请输入" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质押方式：">
                        <Select>
                            {
                                (this.state.pledgeOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质押合同编号：">
                        <Input placeholder="请输入"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质权人：">
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,2)}>
                            {
                                (this.state.curOptions||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债务人：">
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,3)}>
                            {
                                (this.state.curOptionss||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质物类型：">
                        <Select>
                            {
                                (this.state.pledgeTypeOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="评估方式：">
                        <Select>
                            {
                                (this.state.assessmentOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="评估价值：">
                        <Input placeholder="请输入" suffix="元"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债权数额：">
                        <Input placeholder="请输入" suffix="元"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债权起日：">
                        <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债权止日：">
                        <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质押登记：">
                        <Select>
                            {
                                (this.state.registerOption||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.label}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质押登记号：">
                        <Input placeholder="请输入"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质押合同：">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={fileChange} onPreview={handlePreview} multiple>
                            <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="评估报告：">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={fileChange} onPreview={handlePreview} multiple>
                            <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="质押登记证明：">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={fileChange} onPreview={handlePreview} multiple>
                            <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="其他：">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={fileChange} onPreview={handlePreview} multiple>
                            <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col span={24}>
                    <Form.Item label="备注：" className="textareaForm">
                        <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入备注" maxLength={200} showCount/>
                    </Form.Item>
                </Col>
            </>
        )
    }
}