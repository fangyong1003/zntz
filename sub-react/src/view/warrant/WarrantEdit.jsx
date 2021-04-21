import React, {Component} from 'react'
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, Tabs, message, Select, Divider, DatePicker, Upload } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import * as API from '@api/index'
import '@assets/css/public.scss';
const { Option } = Select;

export default class WarrantEdit extends Component{
    state={
        curOption:[],
        curOptions:[],
        curOptionss:[],
        warranOption:[],
    }
    UNSAFE_componentWillMount(){
        this.getWarranType();
    }
    getWarranType = () => {//保证方式
		API.GET(`/${API.ApiPath}/v1/warrant/method/list`,{warrantType:'WARRANT'}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    warranOption:res.data||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    warranOption:[],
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
                    <Form.Item label="债权人：">
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,1)}>
                            {
                                (this.state.curOption||[]).map(item=><Option value={item.value} key={item.value}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债务人：">
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,2)}>
                            {
                                (this.state.curOptions||[]).map(item=><Option value={item.value} key={item.value}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="保证人名称：">
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,3)}>
                            {
                                (this.state.curOptionss||[]).map(item=><Option value={item.value} key={item.value}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="保证人证件号：">
                        <Input placeholder="请输入" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="保证方式：">
                        <Select>
                            {
                                (this.state.warranOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="保证合同编号：">
                        <Input placeholder="请输入"/>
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
                    <Form.Item label="保证合同：">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={fileChange} onPreview={handlePreview} multiple>
                            <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
            </>
        )
    }
}