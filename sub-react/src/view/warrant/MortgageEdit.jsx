import React, {Component} from 'react'
import { Col, Button, Form, Input, message, Select, Divider, DatePicker, Upload, Cascader, Checkbox } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import * as API from '@api/index'
import { regionDataPlus } from 'element-china-area-data'
import '@assets/css/public.scss';
const { TextArea } = Input;
const { Option } = Select;
export default class MortgageEdit extends Component{
    state = {
        certificateOption:[],
        constructionOption:[
            {
                label:'是',
                value:'1',
            },
            {
                label:'否',
                value:'0',

            }
        ],
        curOption:[],
        curOptions:[],
        landCustomerOption:[],
        mortgageOption:[],
        assessmentOption:[],
        fileList:[],
        usufructOption:[],

    }
    UNSAFE_componentWillMount(){
        this.getCertificateList();
        this.getMortgageType();
        this.getAssessment();
        this.getUseUfructOption();
    }
    getUseUfructOption = () => {//土地使用权类型
		API.GET(`/${API.ApiPath}/v1/warrant/land/usufruct/type/list`).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    usufructOption:res.data||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    usufructOption:[],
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
    getMortgageType = () => {//抵押方式
		API.GET(`/${API.ApiPath}/v1/warrant/method/list`,{warrantType:'MORTGAGE'}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    mortgageOption:res.data||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    mortgageOption:[],
                })
			}
		})
    }
    getCertificateList = () => {//证明权利或事项下拉
		API.GET(`/${API.ApiPath}/v1/warrant/certificate/type/list`).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    certificateOption:res.data||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    certificateOption:[],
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
                }else if(type==3){//土地使用权人
                    landArr = res.data.listSearchDTOList||[];
                }
                this.setState({
                    curOption:arr,
                    curOptions:arrs,
                    landCustomerOption:landArr,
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
                <Divider orientation="left" style={{fontWeight:'bold'}}>不动产登记证明</Divider>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="权利证书号：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="证明权利或事项：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Select>
                            {
                                (this.state.certificateOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="在建建筑抵押：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Select>
                            {
                                (this.state.constructionOption||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="抵押权人：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,1)}>
                            {
                                (this.state.curOption||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="抵押人：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,2)}>
                            {
                                (this.state.curOptions||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="抵押人证件号：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Input disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="抵押方式：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Select>
                            {
                                (this.state.mortgageOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="抵押合同编号：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="评估方式：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Select>
                            {
                                (this.state.assessmentOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="评估价值：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入" suffix="元"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债权数额：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入" suffix="元"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债权起日：" name="date" rules={[{ required: true, message: '不能为空' }]}>
                        <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="债权止日：" name="date" rules={[{ required: true, message: '不能为空' }]}>
                        <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="权证：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={fileChange} onPreview={handlePreview} multiple maxCount={10}>
                            <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="抵押合同：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={fileChange} onPreview={handlePreview} multiple maxCount={10}>
                            <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="评估报告：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={fileChange} onPreview={handlePreview} multiple maxCount={10}>
                            <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col span={24}>
                    <Form.Item label="附记/记事/备注：" className="textareaForm" name="values">
                        <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入备注" maxLength={200} showCount/>
                    </Form.Item>
                </Col>
                <Divider orientation="left" style={{fontWeight:'bold'}}>土地</Divider>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="权利证书号：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="土地使用权人：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,3)}>
                            {
                                (this.state.landCustomerOption||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="用途：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="使用权面积：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入" suffix="m²"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="使用权类型：" name="values" rules={[{ required: true, message: '不能为空' }]}>
                        <Select>
                            {
                                (this.state.usufructOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="使用权终止日期：" name="dates" rules={[{ required: true, message: '不能为空' }]}>
                        <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="土地坐落：" name="address" rules={[{ required: true, message: '不能为空' }]}>
                        <Cascader options={regionDataPlus} placeholder="请选择"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:16}} lg={{span:12}}>
                    <Form.Item name="addressDetail" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="详细地址：如道路、门牌号、小区、楼栋号、单元室等" style={{width:'100%'}}/>
                    </Form.Item>
                </Col>
                <Col span={24}>
                    <Form.Item label="附记/记事/备注：" className="textareaForm" name="values">
                        <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入备注" maxLength={200} showCount/>
                    </Form.Item>
                </Col>
                <Divider orientation="left" style={{fontWeight:'bold'}}>房屋</Divider>
                <Form.List name='name' >
                    {(fields, { add, remove }) => (
                        <>
                            {fields.map((field,index) => (
                                <>
                                    <Col span={8}>
                                        <Form.Item key={field.key} label="权利证书号：" name={[field.name, 'rangeValue']} rules={[{ required: true, message: '不能为空' }]}>
                                            <Input placeholder="请输入"/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}>
                                        <Form.Item key={field.key} name={[field.name, 'checkVal']}>
                                            <Checkbox.Group className="goldCheckBox">
                                                <Checkbox value={true}>是否同土地权力证书号</Checkbox>
                                            </Checkbox.Group>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}></Col>
                                    <Col span={8}>
                                        <Form.Item key={field.key} label="房屋所有权人：" name={[field.name, 'rangeValue']} rules={[{ required: true, message: '不能为空' }]}>
                                            <Input placeholder="请输入"/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}>
                                        <Form.Item key={field.key} name={[field.name, 'checkVal']}>
                                            <Checkbox.Group className="goldCheckBox">
                                                <Checkbox value={true}>是否有共有人</Checkbox>
                                            </Checkbox.Group>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}></Col>
                                    <Col span={24}>
                                        <Form.Item label="共有人名称："  key={field.key} name={[field.name, 'valuesss']} rules={[{ required: true, message: '不能为空' }]} className="multipleSelect">
                                            <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,3)} mode="multiple">
                                                {
                                                    (this.state.landCustomerOption||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                                                }
                                            </Select>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}>
                                        <Form.Item key={field.key} label="用途：" name={[field.name, 'rangeValue']} rules={[{ required: true, message: '不能为空' }]}>
                                            <Input placeholder="请输入"/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}>
                                        <Form.Item key={field.key} label="建筑面积：" name={[field.name, 'rangeValue']} rules={[{ required: true, message: '不能为空' }]}>
                                            <Input placeholder="请输入" suffix="m²"/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}></Col>
                                    <Col span={8}>
                                        <Form.Item label="房屋坐落：" name="address" rules={[{ required: true, message: '不能为空' }]}>
                                            <Cascader options={regionDataPlus} placeholder="请选择"/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={16}>
                                        <Form.Item name="addressDetail" rules={[{ required: true, message: '不能为空' }]}>
                                            <Input placeholder="详细地址：如道路、门牌号、小区、楼栋号、单元室等" style={{width:'100%'}}/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={24}>
                                        <Form.Item label="附记/记事/备注：" className="textareaForm">
                                            <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入备注" maxLength={200} showCount/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={24}>
                                        <Form.Item label="权证：" className="textareaForm" name={[field.name, 'rangeValue']} rules={[{ required: true, message: '不能为空' }]}>
                                            <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={fileChange} onPreview={handlePreview} multiple>
                                                <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                                            </Upload>
                                        </Form.Item>
                                    </Col>
                                </>
                            ))}
                        </>
                    )}
                </Form.List>
            </>
        )
    }
}