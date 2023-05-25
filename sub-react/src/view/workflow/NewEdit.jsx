import React, {Component} from 'react'
import {Row, Col, Select , Modal, Form, Input, Radio, Divider, Table, Button, message } from 'antd';
import * as API from '@api/index'
import { tableStyleFun } from '@public/'
import '@assets/css/AddNewNode.scss';
import '@assets/css/public.scss';
import AddNewNode from '@view/workflow/AddNewNode.jsx'
import NodeConfig from '@view/workflow/NodeConfig.jsx'
const { Option } = Select
export default class NewEdit extends Component{
    formRef = React.createRef()
    state={
        visible:false,
        title:'新增工作流',
        list: [
            {
                title: '节点名称',
                dataIndex: 'name',
                key: 'name',
                width:150,
            },
            {
                title: '节点类型',
                dataIndex: 'executeTypeStr',
                key: 'executeTypeStr',
                width:150,
            },
            {
                title: '执行角色',
                dataIndex: 'userRoleName',
                key: 'userRoleName',
                width:150,
                render:(text,record,index) =>(<div>{this.returnUserRoleName(record.wfModelExecuteList || '')}</div>)
            },
            {
                title: '执行人',
                dataIndex: 'userName',
                key: 'userName',
                width:150,
                render:(text,record,index) =>(<div>{this.returnUserName(record.wfModelExecuteList || '')}</div>)
            },
			{
				title: '操作',
				dataIndex: '',
				key: 'index',
                width:150,
                render: (text,record,index) =>
                    (
                        <span key={index}>
                            <Button type="link" className="goldLink" size="small" onClick={()=>{this.$AddNewNode.openDialog(2,record,index)}} style={{display:(record.type!='START_NODE'&&record.type!='END_NODE')?'':'none'}}>编辑</Button>
                            <Button type="link" className="goldLink" size="small" onClick={()=>{this.$NodeConfig.openConfig(record,index)}} style={{display:(record.type!='END_NODE')?'':'none'}}>配置</Button>
                            <Button type="link" className="goldLink" size="small" onClick={()=>{this.deleteItem(record,index)}} style={{display:(record.type!='START_NODE'&&record.type!='END_NODE')?'':'none'}}>删除</Button>
                        </span>
                    )
			},
        ],
        listData:[
            {
                name:'开始节点',
                type:'START_NODE',
                tempId:0,
                code:'',
                conditionTarget:'',
                judgeType:'',
                logicalSymbolCode:'',
                targetTaskId:'',
                wfModelExecuteInfoList:[],
                wfModelTaskExitList:[],
            },
            { 
                name:'结束节点',
                type:'END_NODE',
                tempId:99,
                code:'',
                conditionTarget:'',
                judgeType:'',
                logicalSymbolCode:'',
                targetTaskId:'',
                wfModelExecuteInfoList:[],
                wfModelTaskExitList:[]
            }
        ],
        companyList:[],
        rowData:'',
        nodeDetailInfo:'',
        editType:1,
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    getChildNodeData = (childValue,handelType,handleIndex) => {
        if(handelType==1){//新增
            let listData = JSON.parse(JSON.stringify(this.state.listData));
            let len = this.state.listData.length;
            let lastItem = this.state.listData[len-1];
            listData.pop();
            listData.push(childValue,lastItem)
            listData.forEach((element,index)=>{
                element.tempId = element.id?element.id:index-100;
            })
            this.setState({
                listData: listData||[],
            });
        }else{//编辑
            let listData = JSON.parse(JSON.stringify(this.state.listData));
            listData[handleIndex] = childValue;
            listData[handleIndex].tempId = this.state.listData[handleIndex].tempId;
            listData[handleIndex].id = this.state.listData[handleIndex].id;
            listData[handleIndex].wfModelTaskExitList = this.state.listData[handleIndex].wfModelTaskExitList;
            this.setState({
                listData: listData||[],
            });
        }
    }
    deleteItem = (record,index) => {
        let deepCopyData = JSON.parse(JSON.stringify(this.state.listData))
        deepCopyData.splice(index,1);
        this.setState({
            listData: deepCopyData || [],
        });

    }
    returnUserRoleName = (obj) => {
        var strArr =[];
        if(obj){
            for(var key in obj){
                if(obj[key].userRoleName){
                    strArr.push(obj[key].userRoleName)
                }
            }
        }
      return strArr.join(',');
    }
    returnUserName = (obj) => {
        var strArr =[];
        if(obj){
            for(var key in obj){
                if(obj[key].userName){
                    if(obj[key].userName){
                        strArr.push(obj[key].userName)
                    }
                }
            }
        }
        return strArr.join(',');
    }
    getChildExitData = (childValue,index) => {
        this.state.listData[index].wfModelTaskExitList = childValue;
        this.setState({
            listData:this.state.listData,
        });
    }
    openDialog = async (type,row) => {
        await this.formRef.current.resetFields();
        let newListData = [
            {
                name:'开始节点',
                type:'START_NODE',
                tempId:0,
                code:'',
                conditionTarget:'',
                judgeType:'',
                logicalSymbolCode:'',
                targetTaskId:'',
                wfModelExecuteInfoList:[],
                wfModelTaskExitList:[],
            },
            { 
                name:'结束节点',
                type:'END_NODE',
                tempId:99,
                code:'',
                conditionTarget:'',
                judgeType:'',
                logicalSymbolCode:'',
                targetTaskId:'',
                wfModelExecuteInfoList:[],
                wfModelTaskExitList:[]
            }
        ];
        this.setState({
            listData:newListData
        })
        this.getcompanyList();
        if(type==2){
            this.getModelInfo(row);
        }
        this.setState({
            visible:true,
            title:type==1?'新增工作流':'编辑工作流',
            rowData:row,
            editType:type,
        });
    }
    typeChange = async value => {
        await this.formRef.current.setFieldsValue({businessCode:value});
    }
    getcompanyList = () => {
		API.GET('/common/sys/v1/company/all').then(res=>{
            if(res.code=='000000'){
                this.setState({
                    companyList: res.data||[],
                });
			}else{
				message.error(res.msg)
			}
		})
    }
    getModelInfo = (row) => {
		API.GET(`/${API.ApiPath}/v1/approval/model/info`,{modelId:row.id}).then(res=>{
            if(res.code=='000000'){
                    this.formRef.current.setFieldsValue({
                    companyId:res.data.companyId?res.data.companyId.toString():'',
                    name:res.data.name,
                    noticeStatus:parseInt(res.data.noticeStatus),
                    type:res.data.type,
                    businessCode:res.data.businessCode,
                });
                this.setState({ 
                    listData:res.data.wfModelTaskList,
                    nodeDetailInfo:res.data,
                });
			}else{
				message.error(res.msg)
			}
		})
    }
    handleSubmits = async () => {
        try{
            const values = await this.formRef.current.validateFields();
            let loginUserId = JSON.parse(window.localStorage.getItem('user')).id;
            values.wfModelTaskList = this.state.listData;

            if(this.state.editType==2){
                values.id = this.state.rowData.id;
                values.userId = this.state.rowData.userId;
            }else{
                values.id = '';
            }
            
            let formatArr = [];
            (values.wfModelTaskList || []).forEach((element,index) => {
                if(element.wfModelExecuteList==''){
                    element.wfModelExecuteList = [];
                }else{
                    (element.wfModelExecuteList || []).forEach(item=>{
                        if(item.wfModelExecuteInfoList==''){
                            item.wfModelExecuteInfoList = [];
                        }
                    })
                }
                if(element.wfModelTaskExitList==''){
                    element.wfModelTaskExitList = [];
                }
                formatArr.push(element)
            });


            values.wfModelTaskList = formatArr;
            values.userId = values.userId;
            values.operationUserId = loginUserId;
            
            API.POST(`/${API.ApiPath}/v1/approval/model/add`,values).then(res=>{
                if(res.code=='000000'){
                    message.success(res.msg)
                    this.setState({
                        visible: false,
                    });
                    this.props.getOuterList(1);
                }else{
                    message.error(res.msg)
                }
            })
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
        return(
            <div>
                <Modal className="AddNewNode moDalF4bg" title={this.state.title} maskClosable={false} forceRender visible={this.state.visible} onOk={this.handleSubmits} onCancel={this.closeDialogs} style={{minWidth:'960px'}}
                    footer={[
                        <Button className="defaultBtn" onClick={this.closeDialogs}>取消</Button>,
                        <Button className="goldBtn" onClick={this.handleSubmits}>确定</Button>,
                    ]}>
                    <Form ref={this.formRef} labelCol={{ span: 9 }} wrapperCol={{ span: 12 }} onSubmit={this.handleSubmits} initialValues={{noticeStatus:1}}>
                        <Row>
                            <Col span={12}>
                                <Form.Item label="企业名称：" name="companyId" rules={[{required: true,message: '请选择企业名称'}]}>
                                    <Select>
                                        <Option value={JSON.parse(window.localStorage.getItem('user')).companyId} key={JSON.parse(window.localStorage.getItem('user')).companyId}>{JSON.parse(window.localStorage.getItem('user')).companyName}</Option>
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item label="流程名称：" name="name" rules={[{required: true,message: '请填写流程名称'}]}>
                                    <Input placeholder="请输入流程名称"/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={12}>
                                <Form.Item label="流程类型：" name="type" rules={[{required: true,message: '请选择流程类型'}]}>
                                    <Select onChange={this.typeChange}>
                                        {
                                            this.props.typeOption.map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                            </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item label="流程结束通知所有人：" name="noticeStatus" rules={[{required: true,message: '请选择流程结束通知所有人'}]}>
                                    <Radio.Group className="goldRadio">
                                        <Radio value={1}>是</Radio>
                                        <Radio value={0}>否</Radio>
                                    </Radio.Group>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={12}>
                                <Form.Item label="模板唯一编码：" name="businessCode">
                                    <Input placeholder="请输入模板唯一编码"/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Divider style={{marginTop:0}}/>
                        <Row style={{marginBottom:20}}>
                            <Col span={24} style={{textAlign:'right'}}>
                                <Button onClick={()=>{this.$AddNewNode.openDialog(1)}} className="goldBtn">新增节点</Button>
                            </Col>
                        </Row>
                        <Row style={{padding:'0 20px'}}>
                            <Col span={24}>
                                <Table rowKey={e => e.id} bordered={false} className="common_table" columns={this.state.list} dataSource={this.state.listData} pagination={false} rowClassName={(record, index) => tableStyleFun(index)}/>
                            </Col>
                        </Row>
                    </Form>
                </Modal>
                <AddNewNode onRef={(ref)=> {this.$AddNewNode=ref}} companyList={this.state.companyList} getChildValue={this.getChildNodeData} workFlowInfo={this.state.nodeDetailInfo} editType={this.state.editType} newEditFun={this.formRef}/>
                <NodeConfig onRef={(ref)=> {this.$NodeConfig=ref}} nodeDataCount={this.state.listData} getChildValue={this.getChildExitData} workFlowInfo={this.state.nodeDetailInfo} editType={this.state.editType}/>
            </div>
        )
    }
}