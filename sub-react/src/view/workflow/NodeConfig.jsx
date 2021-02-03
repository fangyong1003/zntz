import React, {Component} from 'react'
import { Modal, message, Form, Input, Row, Col, Button, Select, Radio, Card } from 'antd';
import '@assets/css/AddNewNode.scss';
import '@assets/css/public.scss';
import * as API from '@api/index'
const { Option } = Select;
export default class NodeConfig extends Component{
    formRef = React.createRef()
    state={
        visible:false,
        options:[],
        option1:[
            {name:'不包含',code:'DOES_NOT_CONTAIN'},
            {name:'包含',code:'CONTAIN'},
            {name:'等于',code:'EQUAL_TO'},
            {name:'不等于',code:'NOT_EQUAL_TO'},
        ],
        option2:[
            {name:'等于',code:'EQUAL_TO'},
            {name:'不等于',code:'NOT_EQUAL_TO'},
            {name:'大于',code:'GREATER_THAN'},
            {name:'小于等于',code:'LESS_THAN_OR_EQUAL_TO'},
            {name:'大于等于',code:'GREATER_THAN_OR_EQUAL_TO'},
            {name:'小于',code:'LESS_THAN'},
        ],
        typeArr:[],
        fatherIndex:'',
        nodeRow:'',
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    UNSAFE_componentWillMount(){
    }
    openConfig = async (row,index) => {
        this.getOptions();
        await this.formRef.current.resetFields();
        let exitArr = row.wfModelTaskExitList || [];
        let editValue = [];
        if(exitArr.length>0){
            exitArr.forEach((element,index)=>{
                if(!editValue.find(item=>item.targetTaskId==element.targetTaskId)){
                    editValue.push({
                        conditionType: element.conditionType,
                        code: element.code,
                        conditionTarget: element.conditionTarget,
                        judgeType: element.judgeType,
                        logicalSymbolCode: element.logicalSymbolCode,
                        targetTaskId: element.targetTaskId,
                    })
                }else{
                    for(let indexs=0; indexs<editValue.length; indexs++){
                        if(element.targetTaskId==editValue[indexs].targetTaskId){
                            editValue[indexs].conditionTypes = element.conditionType;
                            editValue[indexs].codes = element.code;
                            editValue[indexs].conditionTargets = element.conditionTarget;
                            editValue[indexs].judgeTypes = element.judgeType;
                        }
                    }
                }
            })
        }else{
            editValue = [{
                code:'',
                conditionTarget:'',
                judgeType:'',
                logicalSymbolCode:'',
                codes:'',
                conditionTargets:'',
                judgeTypes:'',
                targetTaskId:'',
            }]
        }
        let typeArrTemp = [];
        editValue.forEach((element,index) => {
            typeArrTemp[index] = {
                type1: element.conditionType,
                type2: element.conditionTypes,
            }
        });
        this.formRef.current.setFieldsValue({wfModelTaskExitList:editValue});
        this.setState({
            visible:true,
            fatherIndex:index,
            nodeRow:row,
            typeArr:[...typeArrTemp],
        });
    }
    getOptions = () => {
        let companyId = JSON.parse(window.localStorage.getItem('user')).companyId
        API.POST(`/${API.ApiPath}/v1/approval/model/condition/list`,{
            companyId: companyId,
            enablePaging: false,
            status: 0,
            wfType: "",
        }).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    options:res.data.list || []
                })
			}else{
				message.error(res.msg)
			}
		})
    }
    objectValueAllEmpty = (object) => {
        let isEmpty = true;
        Object.keys(object).forEach(function(objKey){
            if(objKey!='targetTaskId'){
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
	formSubmits = async() => {
        try{
            const values = await this.formRef.current.validateFields();
            let newArr = [];
            (values.wfModelTaskExitList || []).forEach(element => {
                if(this.objectValueAllEmpty(element)){//全为空
                    newArr = [{
                        id:"",
                        processId: "",
                        targetTaskId: "",
                        taskId: "",
                        conditionTarget: element.conditionTarget,
                        judgeType: element.judgeType,
                        targetTaskId: element.targetTaskId,
                        code: element.code,
                        logicalSymbolCode:element.logicalSymbolCode
                    }]
                }else{
                    let tempArr = [];
                    if(element.code!=''&&element.code!=undefined&&element.codes!=''&&element.codes!=undefined){
                        tempArr = [
                            {
                                id:"",
                                processId: "",
                                targetTaskId: "",
                                taskId: "",
                                conditionTarget: element.conditionTarget,
                                judgeType: element.judgeType,
                                targetTaskId: element.targetTaskId,
                                code: element.code,
                                logicalSymbolCode:element.logicalSymbolCode
                            },{
                                id:'',
                                processId: "",
                                targetTaskId: "",
                                taskId: "",
                                conditionTarget: element.conditionTargets,
                                judgeType: element.judgeTypes,
                                targetTaskId: element.targetTaskId,
                                code: element.codes,
                                logicalSymbolCode:element.logicalSymbolCode
                            }
                        ]
                    }else if(element.code!=''&&element.code!=undefined){
                         tempArr = [
                            {
                                id:"",
                                processId: "",
                                targetTaskId: "",
                                taskId: "",
                                conditionTarget: element.conditionTarget,
                                judgeType: element.judgeType,
                                targetTaskId: element.targetTaskId,
                                code: element.code,
                                logicalSymbolCode:element.logicalSymbolCode
                            }
                        ]
                    }else if(element.codes!=''&&element.codes!=undefined){
                        tempArr = [
                           {
                               id:"",
                               processId: "",
                               targetTaskId: "",
                               taskId: "",
                               conditionTarget: element.conditionTargets,
                               judgeType: element.judgeTypes,
                               targetTaskId: element.targetTaskId,
                               code: element.codes,
                               logicalSymbolCode:element.logicalSymbolCode
                           }
                       ]
                    }
                    newArr.push(...tempArr)
                }
            });
            console.log(newArr);
            this.props.getChildValue(newArr,this.state.fatherIndex);
            this.setState({
                visible:false,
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
    clearFun = async () => {
        await this.formRef.current.resetFields();
        this.setState({
            typeArr:[],
        });
    }
    codeChange = (id,obj,index,type) => {
        let code;
        let optionchoose;
        this.state.typeArr[index] = {
            type1:this.state.typeArr[index]?this.state.typeArr[index].type1:'',
            type2:this.state.typeArr[index]?this.state.typeArr[index].type2:'',
        }
        if(type==1){//code
            code = this.formRef.current.getFieldValue('wfModelTaskExitList')[index].code;
            optionchoose = this.state.options.find(item=>item.code==code);
            this.state.typeArr[index].type1 = optionchoose.conditionType;
        }else if(type==2){//codes
            code = this.formRef.current.getFieldValue('wfModelTaskExitList')[index].codes;
            optionchoose = this.state.options.find(item=>item.code==code);
            this.state.typeArr[index].type2 = optionchoose.conditionType;
        }
        this.setState({
            typeArr:this.state.typeArr,
        });
    }
    clearTypeArr = index => {
        this.state.typeArr.splice(index,1);
        this.setState({
            typeArr:this.state.typeArr,
        });
    }
    render(){
        const targetNodeOption = this.props.nodeDataCount || [];
        return(
            <div>
                <Modal className="moDalF4bg AddNewNode"  title="出口条件" maskClosable={false} forceRender visible={this.state.visible} onOk={this.formSubmits} onCancel={this.closeDialogs} style={{minWidth:'960px'}}
                    footer={[
                        <Button className="defaultBtn" onClick={this.closeDialogs}>取消</Button>,
                        <Button className="goldBtn" onClick={this.formSubmits}>确定</Button>,
                    ]}>
                    <Form ref={this.formRef} name="basic" labelCol={{ span: 7 }} wrapperCol={{ span: 12 }} onFinish={this.formSubmits}
                        style={{padding:'20px'}}
                        initialValues={
                            {
                                "wfModelTaskExitList": [{
                                    code:'',
                                    conditionTarget:'',
                                    judgeType:'',
                                    logicalSymbolCode:'',
                                    codes:'',
                                    conditionTargets:'',
                                    judgeTypes:'',
                                    targetTaskId:'',
                                }]
                            }
                        }
                    >
                        <Form.List name="wfModelTaskExitList">
                            {(fields, { add, remove }) => (
                                <div>
                                    <Row style={{marginBottom:'20px',textAlign:'right'}}>
                                        <Col span={24} style={{textAlign:'rihgt'}}>
                                            <Button type="primary" onClick={() => {
                                                add({
                                                    code:'',
                                                    conditionTarget:'',
                                                    judgeType:'',
                                                    logicalSymbolCode:'',
                                                    codes:'',
                                                    conditionTargets:'',
                                                    judgeTypes:'',
                                                    targetTaskId:'',
                                                });
                                            }} className="goldBtn">新增出口模块</Button>
                                        </Col>
                                    </Row>
                                    {fields.map((field,index) => (
                                        <Row key={field.key} style={{marginBottom:'20px'}}>
                                            <Col span={24}>
                                                <Card style={{borderRadius:'10px'}}>
                                                    <Row style={{position:'absolute',top:'-0',right:'-0'}}>
                                                        <Col span={24}>
                                                            {
                                                                index>0?
                                                                <Button onClick={() => {remove(field.name);this.clearTypeArr(index)}} style={{backgroundColor:'#F4F4F4',color:'red',border:'none',borderRadius:'0 10px 0 0'}}>删除</Button>:
                                                                <Button onClick={() =>{this.clearFun();this.setState({typeArr:[]})}} style={{backgroundColor:'#F4F4F4',color:'#BA9152',border:'none',borderRadius:'0 10px 0 0'}}>清除</Button>
                                                            }
                                                        </Col>
                                                    </Row>
                                                    <Row>
                                                        <Col span={12}>
                                                            <Form.Item label="出口条件：" {...field} name={[field.name, 'code']} fieldKey={[field.fieldKey, 'code']} key={field.key}>
                                                                <Select onChange={(...arg)=>this.codeChange(...arg,index,1)}>
                                                                    {
                                                                        this.state.options.map(item=><Option value={item.code} key={item.code}>{item.code}</Option>)
                                                                    }
                                                                </Select>
                                                            </Form.Item>
                                                        </Col>
                                                    </Row>
                                                    <Row>
                                                        <Col span={12} style={{marginLeft:'120px'}}>
                                                            <Form.Item {...field} name={[field.name, 'judgeType']} fieldKey={[field.fieldKey, 'judgeType']}  key={field.key} shouldUpdate={(prevValues, currentValues) => (prevValues.wfModelTaskExitList[index]?prevValues.wfModelTaskExitList[index].code:'')!=(currentValues.wfModelTaskExitList[index]?currentValues.wfModelTaskExitList[index].code:'')}>
                                                                <Select>
                                                                    {
                                                                        (this.state.typeArr[index]&&this.state.typeArr[index].type1?this.state.typeArr[index].type1:'')=="STR"?
                                                                        this.state.option1.map(item=><Option value={item.code} key={item.code}>{item.name}</Option>):
                                                                        this.state.option2.map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                                                                    }
                                                                </Select>
                                                            </Form.Item>
                                                        </Col>
                                                        <Col span={12} style={{marginLeft:'-150px'}}>
                                                            <Form.Item {...field} name={[field.name, 'conditionTarget']} fieldKey={[field.fieldKey, 'conditionTarget']} key={field.key}>
                                                                <Input placeholder="请用,分隔条件"/>
                                                            </Form.Item>
                                                        </Col>
                                                    </Row>
                                                    <Row>
                                                        <Col span={12} style={{marginLeft:'120px'}}>
                                                            <Form.Item {...field} name={[field.name, 'logicalSymbolCode']} fieldKey={[field.fieldKey, 'logicalSymbolCode']} key={field.key}>
                                                                <Radio.Group className="goldRadio">
                                                                    <Radio value="AND">且</Radio>
                                                                    <Radio value="OR">或</Radio>
                                                                </Radio.Group>
                                                            </Form.Item>
                                                        </Col>
                                                    </Row>
                                                    <Row>
                                                        <Col span={12}>
                                                            <Form.Item label="出口条件：" {...field} name={[field.name, 'codes']} fieldKey={[field.fieldKey, 'codes']} key={field.key}>
                                                                <Select onChange={(...arg)=>this.codeChange(...arg,index,2)}>
                                                                    {
                                                                        this.state.options.map(item=><Option value={item.code} key={item.code}>{item.code}</Option>)
                                                                    }
                                                                </Select>
                                                            </Form.Item>
                                                        </Col>
                                                    </Row>
                                                    <Row>
                                                        <Col span={12} style={{marginLeft:'120px'}}>
                                                            <Form.Item {...field} name={[field.name, 'judgeTypes']} fieldKey={[field.fieldKey, 'judgeTypes']} key={field.key}>
                                                                <Select>
                                                                    {
                                                                        (this.state.typeArr[index]&&this.state.typeArr[index].type2?this.state.typeArr[index].type2:'')=="STR"?
                                                                        this.state.option1.map(item=><Option value={item.code} key={item.code}>{item.name}</Option>):
                                                                        this.state.option2.map(item=><Option value={item.code} key={item.code}>{item.name}</Option>)
                                                                    }
                                                                </Select>
                                                            </Form.Item>
                                                        </Col>
                                                        <Col span={12} style={{marginLeft:'-150px'}}>
                                                            <Form.Item {...field} name={[field.name, 'conditionTargets']} fieldKey={[field.fieldKey, 'conditionTargets']} key={field.key}>
                                                                <Input placeholder="请用,分隔条件"/>
                                                            </Form.Item>
                                                        </Col>
                                                    </Row>
                                                    <Row>
                                                        <Col span={12}>
                                                            <Form.Item label="目标任务节点：" {...field} name={[field.name, 'targetTaskId']} fieldKey={[field.fieldKey, 'targetTaskId']} key={field.key} rules={[{required: true,message: '不能为空'}]}>
                                                                <Select >
                                                                    {
                                                                        targetNodeOption.map(item=><Option value={item.tempId} key={item.tempId}>{item.name}</Option>)
                                                                    }
                                                                </Select>
                                                            </Form.Item>
                                                        </Col>
                                                    </Row>
                                                </Card>
                                            </Col>
                                        </Row>
                                    ))}
                                </div>
                            )}
                        </Form.List>
                    </Form>
                </Modal>
            </div>
        )
    }
}