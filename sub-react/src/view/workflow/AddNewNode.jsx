import React, {Component} from 'react'
import {Row, Col, Select , Modal, Form, Input, Divider, Checkbox, Button, message, Space } from 'antd';
import { PlusOutlined } from '@ant-design/icons'
import * as API from '@api/index'
import '@assets/css/AddNewNode.scss';
import '@assets/css/public.scss';
const { Option } = Select

export default class AddNewNode extends Component{
    formRef = React.createRef()
    state={
        visible:false,
        title:'新增节点',
        nodeOption:[],
        businessOption:[],
        formOption:[
            {
                roleList:[],
                authList:[],
                operateList:[],
            }
        ],
        fileTypeOption:[],
        editRow:'',
        fatherIndex:'',
        typeStrValue:'',
        modelOption:[],
        handelType:'',
        dataTypeVerify:[],
        isCheckDisabled:false,
    }
    UNSAFE_componentWillMount(){
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    companyChange = (id,obj,index) => {
        this.getAuthList(index,obj);
        this.getRoleList(index,obj);
    }
    getModeOption = ()=>{
        let loginUser = JSON.parse(window.localStorage.getItem('user'));
		API.POST(`/${API.ApiPath}/v1/approval/model/list`,{
            status:2,
            companyId:loginUser.companyId,
            enablePaging:false,
        }).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    modelOption:res.data.list || [],
                })
			}else{
				message.error(res.msg)
			}
		})
    }
    getAuthList = (index,obj)=>{
		API.POST(`/${API.ApiPath}/v1/approval/model/permission`,{
            status:0,
            companyId:obj.companyId,
            enablePaging:false,
        }).then(res=>{
            if(res.code=='000000'){
                this.state.formOption[index].authList = res.data.list || [];
                this.setState({
                    formOption:this.state.formOption,
                })
			}else{
				message.error(res.msg)
			}
		})
    }
	getbusinessCode = ()=>{
        let type = this.props.newEditFun.current.getFieldValue('type');
        if(type==''||type==undefined||type==null){
            message.warning('请选择流程类型后，再新增节点');
            return
        }
		API.GET(`/${API.ApiPath}/v1/approval/common/use/get/business/code`,{type:type}).then(res=>{
            if(res.code=='000000'){
                let arr = [];
                let keyArr = Object.keys(res.data||{});
                let valArr = Object.values(res.data||{});
                (keyArr||[]).forEach((element,index) => {
                    arr.push({
                        name:element,
                        code:valArr[index],
                    })
                });
                this.setState({
                    businessOption:arr,
                })
			}else{
				message.error(res.msg)
			}
		})
    }
    updateOptions = ()=>{
        this.state.formOption.push({
            operateList:[],
            authList:[],
            roleList:[],
        });
        this.setState({
            formOption:this.state.formOption,
        })
    }
    getFileTypeList = (index,obj)=>{
		API.GET(`/${API.ApiPath}/v1/approval/model/execute/info/type`).then(res=>{
            if(res.code=='000000'){                
                let objKeys = Object.keys(res.data||{});
                let arr = [];
                (objKeys || []).map(item=>{
                    arr.push({
                        label:res.data[item],
                        value:item,
                    })
                })
                this.setState({
                    fileTypeOption:arr,
                })
			}else{
				message.error(res.msg)
			}
		})
    }
    roleChange = (id,obj,index)=>{
        this.getOperaList(index,obj)
    }
    getOperaList = (index,obj)=>{
        if(obj.value==''||obj.value==undefined){
            return
        }
		API.GET(`/${API.ApiPath}/v1/approval/operator/role/list`,{
            roleId:obj.value
        }).then(res=>{
            if(res.code=='000000'){
                let newArr = res.data || [];
                if(newArr){
                    newArr.unshift({
                        id:'All',
                        name:'全部',
                    })
                }
                this.state.formOption[index].operateList = newArr;
                this.setState({
                    formOption:this.state.formOption,
                })
			}else{
				message.error(res.msg)
			}
		})
    }
	getRoleList = (index,obj)=>{
		API.POST(`/${API.ApiPath}/v1/approval/role/list`,{
            status:0,
            companyId:obj.companyId,
            enablePaging:false,
        }).then(res=>{
            if(res.code=='000000'){
                this.state.formOption[index].roleList = res.data.list || [];
                this.setState({
                    formOption:this.state.formOption,
                })
			}else{
				message.error(res.msg)
			}
		})
    }
	getModelType = ()=>{
		API.GET(`/${API.ApiPath}/v1/approval/model/node/type`).then(res=>{
            if(res.code=='000000'){  
                let objKeys = Object.keys(res.data||{});
                let newArr = [];
                (objKeys || []).map(item=>{
                    newArr.push({
                        label:res.data[item],
                        value:item,
                    })
                })
                this.setState({
                    nodeOption:newArr || [],
                })
			}else{
				message.error(res.msg)
			}
		})
    }
    openDialog = async (type,row,fatherIndex) => {
        this.setState({
            visible:true,
            title:type==1?'新增节点':'编辑节点',
            editRow:row,
            fatherIndex:fatherIndex,
            handelType:type,
        });
        await this.formRef.current.resetFields();
        if(type==2){//编辑
            let newExecuteList = [];
            let newInfoList = [];
            (row.wfModelExecuteList || []).forEach((element,index) => {
                let userIds;
                if(element.userRoleId=='' || element.userRoleId==undefined){
                    userIds = '';
                }else{
                    if(element.userId=='' || element.userId==undefined){
                        userIds='All'
                    }else{
                        userIds =element.userId.toString();
                    }
                }
                newExecuteList.push({
                    type: row.executeType,
                    userCompanyId: element.userCompanyId?element.userCompanyId.toString():'',
                    userId:userIds,
                    userRoleId: element.userRoleId?element.userRoleId.toString():'',
                    wfModelExecutePermissionArray: element.wfModelExecutePermissionArray?element.wfModelExecutePermissionArray.split(','):[],
                    businessCode:element.businessCode,
                })
                this.getAuthList(index,element);
                this.getRoleList(index,element);
                this.getOperaList(index,{value:element.userRoleId})
                this.state.formOption[index] = {
                    operateList:[],
                    authList:[],
                    roleList:[],
                };
                if(element.wfModelExecuteInfoList){
                    (element.wfModelExecuteInfoList || []).forEach((elements,currentIndex) => {
                        let rangeList = [];
                        let dataRangeArr = [];
                        dataRangeArr = (elements.dataRange!=''&&elements.dataRange!=undefined)?elements.dataRange.split(','):[];
                        (dataRangeArr || []).forEach(item => {
                            rangeList.push({
                                rangeValue:item
                            })
                        })
                        newInfoList.push({
                            dataName: elements.dataName,
                            dataRange: rangeList,
                            dataType: elements.dataType,
                            required: Number(elements.required)==1?[true]:[false],
                        })
                        let dataTypeDeep = this.state.dataTypeVerify
                        if(dataTypeDeep[index]){
                            dataTypeDeep[index] = {isTrueDataType:dataTypeDeep[index].isTrueDataType};
                        }else{
                            dataTypeDeep[index] = {isTrueDataType:[]};
                        }
                        if(elements.dataType=='CHECKBOX'||elements.dataType=='SELECT'){
                            dataTypeDeep[index].isTrueDataType[currentIndex] = true;
                        }else{
                            dataTypeDeep[index].isTrueDataType[currentIndex] = false;
                        }
                        this.setState({
                            dataTypeVerify:dataTypeDeep
                        })
                    })
                }else{
                    newInfoList = [{
                        dataName:'',
                        dataType:'',
                        required:'',
                        dataRange:[
                            {
                                rangeValue:'',
                            }
                        ],
                    }]
                }
                newExecuteList[index].wfModelExecuteInfoList = newInfoList;
                this.setState({
                    formOption:this.state.formOption,
                })
            });
            let newValue = {
                businessCode:row.businessCode,
                tempId:row.tempId,
                childrenProcessId:'',
                code:row.code,
                executeType:row.executeType,
                name:row.name,
                type:row.type,
                wfModelExecuteList:newExecuteList,
            }
            this.setState({typeStrValue:row.executeType})
            this.formRef.current.setFieldsValue(newValue);
        }
        this.getModelType();
        this.getbusinessCode();
        this.getFileTypeList();
    }
    getOptionElement = (options,id) => {
        if(id!='' && options){
            return options.find(element=>id==element.id)
        }
    }
    getTypeElement = (options,value) => {
        if(value!='' && options){
            return options.find(element=>value==element.value)
        }
    }
    typeChange = (values) => {
        if(values=='SUB_PROCESS'){
            this.getModeOption();
        }
        this.setState({
            typeStrValue:values,
        })
        let preValue = this.formRef.current.getFieldValue('name');
        this.formRef.current.resetFields()
        this.state.formOption = [{
            operateList:[],
            authList:[],
            roleList:[],
        }]
        this.setState({
            formOption:this.state.formOption,
        })
        this.formRef.current.setFieldsValue({executeType:values,name:preValue});
    }
    fileTypeChange = (objValue,obj,parentIndex,currentIndex) => {
        let dataTypeDeep = this.state.dataTypeVerify;
        console.log(dataTypeDeep);
        if(objValue=='CHECKBOX'||objValue=='SELECT'){
           if(dataTypeDeep.length==0){
                let pp =[];
                pp[currentIndex] = true;
                dataTypeDeep[parentIndex] = {isTrueDataType:pp};
           }else{
                dataTypeDeep[parentIndex].isTrueDataType[currentIndex] = true;
           }
        }else{
            if(dataTypeDeep.length==0){
                let pp =[];
                pp[currentIndex] = false;
                dataTypeDeep[parentIndex] = {isTrueDataType:pp};
           }else{
            dataTypeDeep[parentIndex].isTrueDataType[currentIndex] = false;
           }
        }
        this.setState({
            dataTypeVerify:dataTypeDeep
        })
        let values = this.formRef.current.getFieldValue('wfModelExecuteList');
        values[parentIndex].wfModelExecuteInfoList[currentIndex].dataRange = [{rangeValue:''}];
        this.formRef.current.setFieldsValue({wfModelExecuteList:values});
    }
    isDisabled = (len) => {
        let isAdd;
        if(len>1){
            isAdd = true;
        }
        this.setState({
            isCheckDisabled:isAdd
        })
    }
    reduceIsDisabled = (len) => {
        let isAdd;
        if(len<3){
            isAdd = false;
        }
        this.setState({
            isCheckDisabled:isAdd
        })
    }
    objectValueAllEmpty = (object) => {
        let isEmpty = true;
        (Object.keys(object||{})||[]).forEach(function(objKey){
            if(objKey!='dataRange'){
                if(object[objKey] != null && object[objKey] != "" && object[objKey] != undefined){
                    isEmpty = false;
                }
            }
        });
        if(isEmpty){//值全为空
            return true;
        }
        return false;
    }
    handleSubmits = async () => {
        try{
            const values = await this.formRef.current.validateFields();
            let newExecuteList = [];
            let newInfoList = [];
            (values.wfModelExecuteList || []).forEach((element,index) => {
                let companyItem;
                let roleItem;
                let oprateItem;
                if(element.userCompanyId!=''){
                    companyItem = this.getOptionElement(this.props.companyList,element.userCompanyId) || '';
                }
                if(element.userRoleId!=''){
                    roleItem = this.getOptionElement(this.state.formOption[index].roleList,element.userRoleId) || '';
                }
                if(element.userId!=''){
                    oprateItem = this.getOptionElement(this.state.formOption[index].operateList,element.userId) || '';
                }
                newExecuteList.push({
                    type: values.executeType,
                    userCompanyId: element.userCompanyId,
                    userCompanyName: companyItem?companyItem.name:'',
                    userId: element.userId=='All'||element.userId==''?'':element.userId,
                    userName: (element.userId=='All'||element.userId=='')?'':oprateItem.name,
                    userRoleId: element.userRoleId,
                    userRoleName: roleItem?roleItem.name:'',
                    userDeptId: oprateItem?oprateItem.deptId:'',
                    userDeptName: oprateItem?oprateItem.deptName:'',
                    userType: (element.userId=='All'||element.userId=='' && element.userRoleId!='')?'ROLE':'PERSONAL',
                    wfModelExecutePermissionArray: element.wfModelExecutePermissionArray?element.wfModelExecutePermissionArray.join(','):'',
                    businessCode:element.businessCode,
                })
                if(element.wfModelExecuteInfoList){
                    (element.wfModelExecuteInfoList || []).forEach(elements => {
                        if(!this.objectValueAllEmpty(elements)){
                            let range = [];
                            let rangeList = [];
                            (elements.dataRange || []).forEach(item => {
                                range.push(item.rangeValue)
                                rangeList.push({
                                    dataValue:item.rangeValue
                                })
                            })
                            newInfoList.push({
                                dataName: elements.dataName,
                                dataRange: range.join(','),
                                dataRangeList: rangeList,
                                dataType: elements.dataType,
                                required: elements.required[0]?1:0,
                            })
                        }
                    })
                }else{
                    newInfoList = []
                }
                newExecuteList[index].wfModelExecuteInfoList = newInfoList;
            });
            let typeItem;
            if(values.executeType!=''){
                typeItem = this.getTypeElement(this.state.nodeOption,values.executeType) || '';
            }
            let newValue = {
                id:values.id,
                tempId:values.tempId,
                processId:values.processId,
                childrenProcessId:values.childrenProcessId,
                childrenProcessName:values.childrenProcessName,
                executeType:values.executeType,
                name:values.name,
                executeTypeStr:typeItem.label,
                businessCode:values.businessCode,
                type:'COMMON_NODE',
                wfModelExecuteList:newExecuteList,
            }
            this.props.getChildValue(newValue,this.state.handelType,this.state.fatherIndex);
            this.setState({
                  visible: false,
            });
        }catch(errorInfo){
            console.log(errorInfo);
        }
    }
	closeDialogs = () => {
		this.setState({
		  	visible: false,
		});
    }
    render(){
        const FileChild = props => {
            const { faterField } = props;
            return (  
                <Form.List name={[faterField.name, "dataRange"]}>
                    {(fields, { add, remove }) => (
                        <div>
                            {fields.map((fileInnerField, index) => (
                                <Row key={fileInnerField.key}>
                                    <Col span={24}>
                                        <Row>
                                            <Col span={12} style={{marginBottom:'-20px',marginLeft:'96px'}}>
                                                <Form.Item {...fileInnerField} key={faterField.key} fieldKey={[fileInnerField.fieldKey, 'rangeValue']}>
                                                    <Form.Item key={faterField.key} name={[fileInnerField.name, 'rangeValue']}>
                                                        <Input placeholder="请输入值区间" style={{width:'228px'}}/>
                                                    </Form.Item>
                                                    <Space style={{position:'absolute',top:'10px',left:'246px'}}>
                                                        <Button className="circleBtn" onClick={() => add({rangeValue:''})} shape="circle">+</Button>
                                                        {
                                                            index>0?
                                                            (<Button className="circleBtn" onClick={() => remove(fileInnerField.name)} shape="circle">-</Button>):
                                                            null
                                                        }
                                                    </Space>
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                    </Col>
                                </Row>
                            ))}
                        </div>
                    )}
                </Form.List>
            )
        }
        const ChildFormList = props => {
            const { outerField, parentIndex } = props;
            return (
                <Form.List name={[outerField.name, "wfModelExecuteInfoList"]}>
                    {(fields, { add, remove }) => (
                        <div>
                            {fields.map((innerField,index) => (
                                <Row key={innerField.key}>
                                    <Col span={24}>
                                        <Row>
                                            <Col span={12}>
                                                <Form.Item label="附属资料名称：" {...innerField} name={[innerField.name, 'dataName']} key={outerField.key} fieldKey={[innerField.fieldKey, 'dataName']}>
                                                    <Input placeholder="请输入附属资料名称"/>
                                                </Form.Item>
                                            </Col>
                                            <Col span={12} pull={2} style={{marginBottom:'-20px'}}>
                                                <Form.Item {...innerField} key={outerField.key}>
                                                    <Form.Item key={outerField.key} name={[innerField.name, 'required']} fieldKey={[innerField.fieldKey, 'required']} style={{position:'absolute',top:'5px'}}>
                                                        <Checkbox.Group className="goldCheckBox">
                                                            <Checkbox value={true}>必填</Checkbox>
                                                        </Checkbox.Group>
                                                    </Form.Item>
                                                    <Space style={{position:'absolute',top:'5px',left:'60px'}}>
                                                        {
                                                            index==0?
                                                            (<Button onClick={() => {add({
                                                                    dataName:'',
                                                                    dataType:'',
                                                                    required:'',
                                                                    dataRange:[
                                                                        {
                                                                            rangeValue:'',
                                                                        }
                                                                    ],
                                                                });
                                                                this.isDisabled(fields.length);
                                                            }} disabled={this.state.isCheckDisabled} shape="circle" className="circleBtn">+</Button>):
                                                            (<Button onClick={() => {remove(innerField.name);this.reduceIsDisabled(fields.length);}} shape="circle" className="circleBtn">-</Button>)
                                                        }
                                                    </Space>
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col span={12}>
                                                <Form.Item label="附属资料类型：" {...innerField} name={[innerField.name, 'dataType']} key={outerField.key} fieldKey={[innerField.fieldKey, 'dataType']}>
                                                    <Select onChange={(...arg)=>this.fileTypeChange(...arg,parentIndex,index)}>
                                                        {
                                                            this.state.fileTypeOption.map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                                        }
                                                    </Select>
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                        <Row>
                                            <Col span={12}>
                                                <Form.Item>
                                                    {
                                                        (this.state.dataTypeVerify[parentIndex]&&this.state.dataTypeVerify[parentIndex].isTrueDataType[index]&&this.state.dataTypeVerify[parentIndex].isTrueDataType[index])?
                                                        (<div><FileChild faterField={innerField}/></div>):
                                                        null
                                                    }
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                    </Col>
                                </Row>
                            ))}                                                        
                        </div>
                    )}
                </Form.List>
            )
        }
        return(
            <Modal title={this.state.title} maskClosable={false} forceRender className="AddNewNode moDalF4bg" visible={this.state.visible} onOk={this.handleSubmits} onCancel={this.closeDialogs} style={{minWidth:'960px'}}
                footer={[
                    <Button className="defaultBtn" onClick={this.closeDialogs}>取消</Button>,
                    <Button className="goldBtn" onClick={this.handleSubmits}>确定</Button>,
                ]}>
                <Form ref={this.formRef} labelCol={{ span: 5 }} wrapperCol={{ span: 12 }} style={{padding:'20px'}}
                    initialValues={
                        {
                            "wfModelExecuteList": [{
                                businessCode:'',
                                wfModelExecutePermissionArray:'',
                                userCompanyId:'',
                                userId:'',
                                userRoleId:'',
                                wfModelExecuteInfoList:[{
                                    dataName:'',
                                    dataType:'',
                                    required:'',
                                    dataRange:[
                                        {
                                            rangeValue:'',
                                        }
                                    ],
                                }]
                            }]
                        }
                    }>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="节点名称：" name="name" rules={[{ required: true, message: '不能为空' }]}>
                                <Input placeholder="请输入节点名称"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="节点类型：" name="executeType" rules={[{ required: true, message: '不能为空' }]}>
                                <Select onChange={this.typeChange}>
                                    {
                                        (this.state.nodeOption || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                    }
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="业务编码：" name="businessCode">
                                <Select allowClear={true}>
                                    {
                                        (this.state.businessOption || []).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                                    }
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    {
                        this.state.typeStrValue=='SUB_PROCESS'?(
                            <Row>
                                <Col span={12}>
                                    <Form.Item label="现有流程：" name="childrenProcessId" rules={[{ required: true, message: '不能为空' }]}>
                                        <Select>
                                            {
                                                (this.state.modelOption || []).map(item=><Option value={item.id} key={item.id}>{item.name}</Option>)
                                            }
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row>
                        ):(
                            <Form.List name="wfModelExecuteList">
                                {(fields, { add, remove }) => (
                                    <div>
                                        {fields.map((field,index) => (
                                            <Row key={field.key}>
                                                <Col span={24}>
                                                    <Divider/>
                                                    {
                                                        index==0?null:(
                                                            <Row>
                                                                <Col span={24} style={{textAlign:'right'}}>{}
                                                                    <Button type="danger" onClick={() => remove(field.name)}>删除</Button>
                                                                </Col>
                                                            </Row>
                                                        )
                                                    }
                                                    <Row>
                                                        <Col span={12}>
                                                            <Form.Item label="企业名称：" {...field} name={[field.name, 'userCompanyId']} fieldKey={[field.fieldKey, 'userCompanyId']} rules={[{ required: true, message: '不能为空'}]}>
                                                                <Select onChange={(...arg)=>this.companyChange(...arg,index)}>
                                                                    {
                                                                        (this.props.companyList || []).map(item=><Option value={item.id} key={item.id}>{item.name}</Option>)
                                                                    }
                                                                </Select>
                                                            </Form.Item>
                                                        </Col>
                                                    </Row>
                                                    {
                                                        (this.state.typeStrValue=='DYNAMIC_COLLECTIVE_OPINION'||this.state.typeStrValue=='CHARGE_LEADER_APPROVAL'||this.state.typeStrValue=='DEPARTMENT_LEADER_APPROVAL'||this.state.typeStrValue=='SUPERIOR_DEPARTMENT_LEADER_APPROVAL'||this.state.typeStrValue=='APPLICANT_HANDLE')?null:(
                                                            <Row>
                                                                <Col span={12}>
                                                                    <Form.Item label="执行角色：" {...field} name={[field.name, 'userRoleId']} fieldKey={[field.fieldKey, 'userRoleId']}>
                                                                        <Select onChange={(...arg)=>this.roleChange(...arg,index)}>
                                                                            {
                                                                                (this.state.formOption[index].roleList || []).map(item=><Option value={item.id} key={item.id}>{item.name}</Option>)
                                                                            }
                                                                        </Select>
                                                                    </Form.Item>
                                                                </Col>
                                                                <Col span={12} pull={2}>
                                                                    <Form.Item {...field} name={[field.name, 'userId']} fieldKey={[field.fieldKey, 'userId']}>
                                                                        <Select>
                                                                            {
                                                                                (this.state.formOption[index].operateList || []).map(item=><Option value={item.id} key={item.id}>{item.name}</Option>)
                                                                            }
                                                                        </Select>
                                                                    </Form.Item>
                                                                </Col>
                                                            </Row>
                                                        )
                                                    }
                                                    {
                                                        this.state.typeStrValue=='DYNAMIC_COLLECTIVE_OPINION'?null:(
                                                        <Row>
                                                            <Col span={24} style={{marginLeft:'-95px'}}>
                                                                <Form.Item label="操作权限：" {...field} name={[field.name, 'wfModelExecutePermissionArray']} fieldKey={[field.fieldKey, 'wfModelExecutePermissionArray']}>
                                                                    <Checkbox.Group className="goldCheckBox">
                                                                        {
                                                                            (this.state.formOption[index].authList || []).map(item=><Checkbox value={item.code} key={item.id}>{item.name}</Checkbox>)
                                                                        }
                                                                    </Checkbox.Group>
                                                                </Form.Item>
                                                            </Col>
                                                        </Row>
                                                        )
                                                    }
                                                    <Row>
                                                        <Col span={12}>
                                                            <Form.Item label="业务编码：" {...field} name={[field.name, 'businessCode']} fieldKey={[field.fieldKey, 'businessCode']}>
                                                                <Select allowClear={true}>
                                                                    {
                                                                        (this.state.businessOption || []).map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                                                                    }
                                                                </Select>
                                                            </Form.Item>
                                                        </Col>
                                                    </Row>
                                                    <Row>
                                                        <Col span={24}>
                                                            <ChildFormList outerField={field} parentIndex={index}/>
                                                        </Col>
                                                    </Row>
                                                </Col>
                                            </Row>
                                        ))}
                                        {
                                            (this.state.typeStrValue=='COLLECTIVE_OPINION'||this.state.typeStrValue=='COLLECTIVE_APPROVAL'||this.state.typeStrValue=='EXCLUSIVE_APPROVAL')?(
                                                <Row>
                                                    <Col span={24}>
                                                        <Button onClick={() => {
                                                            add({
                                                                businessCode:'',
                                                                wfModelExecutePermissionArray:'',
                                                                userCompanyId:'',
                                                                userId:'',
                                                                userRoleId:'',
                                                                wfModelExecuteInfoList:[{
                                                                    dataName:'',
                                                                    dataType:'',
                                                                    required:'',
                                                                    dataRange:[
                                                                        {
                                                                            rangeValue:'',
                                                                        }
                                                                    ],
                                                                }]
                                                            });
                                                            this.updateOptions();
                                                        }} icon={<PlusOutlined/>} className="addBtn">添加其他人员</Button>
                                                    </Col>
                                                </Row>
                                            ):null
                                        }
                                    </div>
                                )}
                            </Form.List>
                        )
                    }
                </Form>
            </Modal>
        )
    }
}