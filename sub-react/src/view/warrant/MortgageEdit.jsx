import React, {Component} from 'react'
import { Col, Button, Form, Input, message, Select, Divider, DatePicker, Upload, Cascader, Checkbox, Space } from 'antd';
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
        fileList1:[],
        fileList2:[],
        fileList3:[],
        fileList4:[[]],
        usufructOption:[],
        houseCurOption:[],
        houseCustomerOption:[],
        assRequired:false,
        houseRequired:true,
        isOwnerArr:[true],
        isSamelandArr:[false],
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    resetVal = () => {
        this.setState({
            curOption:[],
            curOptions:[],
            fileList1:[],
            fileList2:[],
            fileList3:[],
            fileList4:[],
            houseCurOption:[],
            houseCustomerOption:[],
            assRequired:false,
            houseRequired:true,
            isOwnerArr:[true],
            isSamelandArr:[false],
        })
    }
    sameLandChange = async (value,index) => {
        const values = await this.props.setFormVal.current.getFieldsValue()
        if(value[0]){
            values.houses[index].houseCertificateReport = [];
            values.houses[index].houseCertificateNo = values.landCertificateNo;
        }else{
            values.houses[index].houseCertificateNo = '';
        }
        await this.props.setFormVal.current.setFieldsValue(values);

        this.state.isSamelandArr[index] = value[0] || false;
        this.state.fileList4[index] = [];
        this.setState({
            isSamelandArr:this.state.isSamelandArr,
            fileList:this.state.fileList4,
        })
    }
    ownerChange = async (value,index) => {
        if(value[0]!=true){
            const values = await this.props.setFormVal.current.getFieldsValue()
            values.houses[index].coOwner = [];
            await this.props.setFormVal.current.setFieldsValue(values);
        }
        this.state.isOwnerArr[index] = value[0] || false;
        this.setState({
            isOwnerArr:this.state.isOwnerArr,
        })
    }
    buildingChange = value => {
        let booleanVal = true;
        if(value=='0'){
            booleanVal = true;
        }else if(value=='1'){
            booleanVal = false;
        }
        this.setState({
            houseRequired:booleanVal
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
    curChange = async value => {//抵押人改变
        API.GET(`/${API.ApiPath}/v1/customer/view`,{customerNo:value}).then(async res=>{
            if(res.code=='000000'){
                // 客户证件号
                await this.props.setFormVal.current.setFieldsValue({customerCardNo:res.data.certNumber})
			}else{
                message.error(res.msg);
			}
		})
    }
    getCurOptions = async (value,index,type) => {//房屋相关客户
		API.POST(`/${API.ApiPath}/v1/customer/list`,{
            searchName:value,
            type:'',
            pageSize:10,
			pageNum:1,
		}).then(res=>{
            if(res.code=='000000'){
                if(type==1){//房屋所有人
                    this.state.houseCurOption[index] = res.data.listSearchDTOList||[];
                }else if(type==2){//房屋共有人
                    this.state.houseCustomerOption[index] = res.data.listSearchDTOList||[];
                }
                this.setState({
                    houseCurOption:this.state.houseCurOption,
                    houseCustomerOption:this.state.houseCustomerOption,
                })
			}else{
                message.error(res.msg);
			}
		})
    }
    updateOption = index => {
        this.state.houseCurOption.push([]);
        this.state.houseCustomerOption.push([]);
        this.state.fileList4.push([]);
        this.state.isOwnerArr.push(true);
        this.state.isSamelandArr.push(false);
        this.setState({
            houseCurOption:this.state.houseCurOption,
            houseCustomerOption:this.state.houseCustomerOption,
            fileList:this.state.fileList4,
            isOwnerArr:this.state.isOwnerArr,
            isSamelandArr:this.state.isSamelandArr,
        })
    }
    removeOption = index => {
        this.state.houseCurOption.splice(index,1);
        this.state.houseCustomerOption.splice(index,1);
        this.state.fileList4.splice(index,1);
        this.state.isOwnerArr.splice(index,1);
        this.state.isSamelandArr.splice(index,1);
        this.setState({
            houseCurOption:this.state.houseCurOption,
            houseCustomerOption:this.state.houseCustomerOption,
            fileList:this.state.fileList4,
            isOwnerArr:this.state.isOwnerArr,
            isSamelandArr:this.state.isSamelandArr,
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
                    info.fileList.pop();
                    this.setState({
                        fileList1:info.fileList,
                    })
                }
            }else if(info.file.status=='error'){
                info.fileList.pop();
                this.setState({
                    fileList1:info.fileList,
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
        const fileChange4 = (info,index) => {
            if(info.file.status!='uploading'){
                if(info.file.response.code=='000000'){
                    this.state.fileList4[index] = info.fileList
                    this.setState({
                        fileList4:this.state.fileList4,
                    })
                }else{
                    message.error('上传失败')
                    info.fileList.pop();
                    this.state.fileList4[index] = info.fileList
                    this.setState({
                        fileList4:this.state.fileList4,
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
                <Divider orientation="left" style={{fontWeight:'bold'}}>不动产登记证明</Divider>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="权利证书号：" name="certificateNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="证明权利或事项：" name="certificateType" rules={[{ required: true, message: '不能为空' }]} disabled={this.props.fatherState.reSign}>
                        <Select>
                            {
                                (this.state.certificateOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="在建建筑抵押：" name="constructionTag" rules={[{ required: true, message: '不能为空' }]}>
                        <Select onChange={this.buildingChange}>
                            {
                                (this.state.constructionOption||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="抵押权人：" name="creditorCustomerNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,1)}>
                            {
                                (this.state.curOption||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="抵押人：" name="customerNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,2)} onChange={this.curChange}>
                            {
                                (this.state.curOptions||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="抵押人证件号：" name="customerCardNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Input disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="抵押方式：" name="warrantMethod" rules={[{ required: true, message: '不能为空' }]}>
                        <Select>
                            {
                                (this.state.mortgageOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="抵押合同编号：" name="contractNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入"/>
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
                    <Form.Item label="权证：" name="certificateReport" rules={[{ required: true, message: '不能为空' }]}>
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList1} onChange={fileChange1} onPreview={handlePreview} multiple maxCount={10}>
                            <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="抵押合同：" name="contractFile" rules={[{ required: true, message: '不能为空' }]}>
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList2} onChange={fileChange2} onPreview={handlePreview} multiple maxCount={10}>
                            <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="评估报告：" name="assessmentReport" rules={this.state.assRequired==true?[{ required: true, message: '不能为空' }]:null}>
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList3} onChange={fileChange3} onPreview={handlePreview} multiple maxCount={10}>
                            <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Col>
                <Col span={24}>
                    <Form.Item label="附记/记事/备注：" name="remark" className="textareaForm">
                        <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入备注" maxLength={200} showCount/>
                    </Form.Item>
                </Col>
                <Divider orientation="left" style={{fontWeight:'bold'}}>土地</Divider>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="权利证书号：" name="landCertificateNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="土地使用权人：" name="landCustomerNo" rules={[{ required: true, message: '不能为空' }]}>
                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value,3)}>
                            {
                                (this.state.landCustomerOption||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="用途：" name="landPurpose" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="使用权面积：" name="landArea" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="请输入" suffix="m²"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="使用权类型：" name="usufructType" rules={[{ required: true, message: '不能为空' }]}>
                        <Select>
                            {
                                (this.state.usufructOption||[]).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                            }
                        </Select>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="使用权终止日期：" name="usufructOverTime" rules={[{ required: true, message: '不能为空' }]}>
                        <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:8}} lg={{span:12}}>
                    <Form.Item label="土地坐落：" name="landAddress" rules={[{ required: true, message: '不能为空' }]}>
                        <Cascader options={regionDataPlus} placeholder="请选择"/>
                    </Form.Item>
                </Col>
                <Col xl={{span:16}} lg={{span:12}}>
                    <Form.Item name="landAddressDetail" rules={[{ required: true, message: '不能为空' }]}>
                        <Input placeholder="详细地址：如道路、门牌号、小区、楼栋号、单元室等" style={{width:'100%'}}/>
                    </Form.Item>
                </Col>
                <Col xl={{span:24}} lg={{span:24}}>
                    <Form.Item label="附记/记事/备注：" name="landRemark" className="textareaForm">
                        <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入备注" maxLength={200} showCount/>
                    </Form.Item>
                </Col>
                <Divider orientation="left" style={{fontWeight:'bold'}}>房屋</Divider>
                <Form.List name='houses'>
                    {(fields, { add, remove }) => (
                        <>
                            {fields.map((field,index) => (
                                <>
                                    <Col span={8}>
                                        <Form.Item key={field.key} label="权利证书号：" name={[field.name, 'houseCertificateNo']} rules={this.state.houseRequired==true?[{ required: true, message: '不能为空' }]:null}>
                                            <Input placeholder="请输入"/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}>
                                        <Form.Item key={field.key} name={[field.name, 'certificateLandTag']}>
                                            <Checkbox.Group className="goldCheckBox" onChange={value=>this.sameLandChange(value,index)}>
                                                <Checkbox value={true}>是否同土地权力证书号</Checkbox>
                                            </Checkbox.Group>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}></Col>
                                    <Col span={8}>
                                        <Form.Item key={field.key} label="房屋所有权人：" name={[field.name, 'ownerCustomerNo']} rules={this.state.houseRequired==true?[{ required: true, message: '不能为空' }]:null}>
                                        <Select showSearch filterOption={false} onSearch={value=>this.getCurOptions(value,index,1)}>
                                            {
                                                (this.state.houseCurOption[index]||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                                            }
                                        </Select>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}>
                                        <Form.Item key={field.key} name={[field.name, 'coOwnerTag']}>
                                            <Checkbox.Group className="goldCheckBox" onChange={value=>this.ownerChange(value,index)}>
                                                <Checkbox value={true}>是否有共有人</Checkbox>
                                            </Checkbox.Group>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}></Col>
                                    {
                                        this.state.isOwnerArr[index]?
                                        <Col span={24}>
                                            <Form.Item label="共有人名称："  key={field.key} name={[field.name, 'coOwner']} rules={this.state.houseRequired==true?[{ required: true, message: '不能为空' }]:null} className="multipleSelect">
                                                <Select showSearch filterOption={false} onSearch={value=>this.getCurOptions(value,index,2)} mode="multiple">
                                                    {
                                                        (this.state.houseCustomerOption[index]||[]).map(item=><Option value={item.customerNo} key={item.customerNo}>{item.name}</Option>)
                                                    }
                                                </Select>

                                            </Form.Item>
                                        </Col>:null
                                    }
                                    <Col span={8}>
                                        <Form.Item key={field.key} label="用途：" name={[field.name, 'housePurpose']} rules={this.state.houseRequired==true?[{ required: true, message: '不能为空' }]:null}>
                                            <Input placeholder="请输入"/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}>
                                        <Form.Item key={field.key} label="建筑面积：" name={[field.name, 'houseArea']} rules={this.state.houseRequired==true?[{ required: true, message: '不能为空' }]:null}>
                                            <Input placeholder="请输入" suffix="m²"/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={8}></Col>
                                    <Col span={8}>
                                        <Form.Item label="房屋坐落：" name={[field.name, 'houserAddress']} rules={this.state.houseRequired==true?[{ required: true, message: '不能为空' }]:null}>
                                            <Cascader options={regionDataPlus} placeholder="请选择"/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={16}>
                                        <Form.Item name={[field.name, 'houseAddressDetail']} rules={this.state.houseRequired==true?[{ required: true, message: '不能为空' }]:null}>
                                            <Input placeholder="详细地址：如道路、门牌号、小区、楼栋号、单元室等" style={{width:'100%'}}/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={24}>
                                        <Form.Item label="附记/记事/备注：" name={[field.name, 'houseRemark']} className="textareaForm">
                                            <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入备注" maxLength={200} showCount/>
                                        </Form.Item>
                                    </Col>
                                    {
                                        !this.state.isSamelandArr[index]?
                                            <Col span={24}>
                                                <Form.Item label="权证：" name={[field.name, 'houseCertificateReport']} rules={this.state.houseRequired==true?[{ required: true, message: '不能为空' }]:null}>
                                                    <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList4[index]} onChange={info=>fileChange4(info,index)} onPreview={handlePreview} multiple>
                                                        <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                                                    </Upload>
                                                </Form.Item>
                                            </Col>:null
                                        }
                                    <Col span={24}>
                                        <Space>
                                            {
                                                index==0?
                                                (<Button onClick={()=>{add({
                                                    houseCertificateNo:'',
                                                    certificateLandTag:'',
                                                    ownerCustomerNo:'',
                                                    coOwnerTag:[true],
                                                    coOwner:[],
                                                    housePurpose:'',
                                                    houseArea:'',
                                                    houserAddress:[],
                                                    houseAddressDetail:'',
                                                    houseRemark:'',
                                                    houseCertificateReport:[],
                                                });this.updateOption(index);
                                                }} className="goldBorderBtn">添 加</Button>):
                                                (<Button onClick={()=>{remove(field.name);this.removeOption(index)}} className="deleteBorderBtn">删 除</Button>)
                                            }
                                        </Space>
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