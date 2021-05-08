import React, {Component} from 'react'
import {Col, Form, Input, message, Select, DatePicker, Upload } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import * as API from '@api/index'
import '@assets/css/public.scss';
const { Option } = Select;

export default class WarrantEdit extends Component{
    state={
        curOption:[],
        curOptions:[],
        curOptionss:[],
        warranOption:[],
        fileList:[],
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    resetVal = () => {
        this.setState({
            curOption:[],
            curOptions:[],
            curOptionss:[],
            fileList:[],
        })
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
    curChange = async value => {//保证人改变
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
        let neture='';
        if(type==2||type==3){
            neture = 'EXTERNAL';
        }
        API.GET(`/${API.ApiPath}/v1/customer/bank/list/info`,{
            customerName:value,
            customerNature:neture,
        }).then(res=>{
            if(res.code=='000000'){
                let arr,arrs,landArr;
                let singleArr = [];
                (res.data || []).forEach(item=>{
                    if(singleArr.length<=0){
                        singleArr.push(item);
                    }else{
                        let isIncludes = singleArr.find(element=>(item.customerNo==element.customerNo));
                        if(isIncludes==undefined){
                            singleArr.push(item);
                        }
                    }
                })
                if(type==1){//债权人
                    arr = singleArr;
                }else if(type==2){//债务人
                    arrs = singleArr;
                } else if(type==3){//保证人
                    landArr = singleArr;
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
            if(info.file.status === 'error'){
                message.error('上传失败')
                info.fileList.pop();
            }else if(info.file.status === 'done'){
                if(info.file.response.code!='000000'){
                    message.error(info.file.response.msg)
                    info.fileList.pop();
                }
            }
            this.setState({
                fileList:info.fileList,
            })
        }
        const handlePreview = async file => {
            let src = file.response.data.url;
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
                    <Form.Item label="债权人：" name="creditorCustomerNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,1)} disabled={this.props.fatherState.reSign}>
                            {
                                (this.state.curOption||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.bankAccountName}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债务人：" name="debtorCustomerNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,2)} disabled={this.props.fatherState.reSign}>
                            {
                                (this.state.curOptions||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.bankAccountName}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="保证人名称：" name="customerNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,3)} onChange={this.curChange}>
                            {
                                (this.state.curOptionss||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.bankAccountName}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="保证人证件号：" name="customerCardNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="保证方式：" name="warrantMethod" rules={[{ required: true, message: '不能为空' }]}>
                        <Select>
                            {
                                (this.state.warranOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="保证合同编号：" name="contractNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入"/>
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
                <Col xl={{span:8}} lg={{span:12}}></Col>
                <Col span={24}>
                    <Form.Item label="保证合同：" name="contractFile" rules={[{ required: true, message: '不能为空' }]}>
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={fileChange} onPreview={handlePreview} multiple listType="picture-card">
                            {this.state.fileList.length >= 10 ? null : <PlusOutlined/>}
                        </Upload>
                    </Form.Item>
                </Col>
            </>
        )
    }
}