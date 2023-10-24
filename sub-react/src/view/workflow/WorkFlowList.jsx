import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Select, Form, Input, Pagination, Popconfirm, Card } from 'antd';
import * as API from '@api/index'
import NewEdit from '@view/workflow/NewEdit.jsx'
import DetailMsg from '@view/workflow/DetailMsg.jsx'
import WorkflowVerify from '@view/workflow/WorkflowVerify.jsx'
import { dateTime, tableStyleFun } from '@public/'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
const { Option } = Select
class WorkFlowList extends Component {
    state = {
        list: [
            {
                title: '流程名称',
                dataIndex: 'name',
                key: 'name',
                width:150,
            },
            {
                title: '流程类型',
                dataIndex: 'typeStr',
                key: 'typeStr',
                width:150,
            },
            {
                title: '创建人',
                dataIndex: 'userName',
                key: 'userName',
                width:150,
            },
            {
                title: '创建时间',
                dataIndex: 'createTime',
                key: 'createTime',
                width:180,
                render:value=>dateTime(value),
            },
            {
                title: '流程状态',
                dataIndex: 'statusStr',
                key: 'statusStr',
                width:150,
            },
            {
                title: '更新时间',
                dataIndex: 'updateTime',
                key: 'updateTime',
                width:180,
                render:value=>dateTime(value),
            },
			{
				title: '操作',
				dataIndex: '',
				key: 'id',
                width:250,
                fixed: 'right',
				render: (text,index) => 
					<span key={index}>
                        {
						    ishasBtn(this.props.location.state,'启用')?<Button type="link" className="goldLink" size="small" onClick={()=>{this.startStop(text,0)}} style={{display:(text.status==0||text.status==4)?'':'none'}}>启用</Button>:null
                        }
                        {
                            ishasBtn(this.props.location.state,'禁用')?<Button type="link" className="goldLink" size="small" onClick={()=>{this.startStop(text,1)}} style={{display:text.status==2?'':'none'}}>禁用</Button>:null
                        }
                        {
                            ishasBtn(this.props.location.state,'启用审核')?<Button type="link" className="goldLink" size="small" onClick={()=>{this.verify(text,0)}} style={{display:text.status==1?'':'none'}}>启用审核</Button>:null
                        }
                        {
                            ishasBtn(this.props.location.state,'禁用审核')?<Button type="link" className="goldLink" size="small" onClick={()=>{this.verify(text,1)}} style={{display:text.status==3?'':'none'}}>禁用审核</Button>:null
                        }
                        {
                            ishasBtn(this.props.location.state,'编辑')?<Button type="link" className="goldLink" size="small" onClick={()=>{this.addItem(2,text)}} style={{display:(text.status==0||text.status==4)?'':'none'}}>编辑</Button>:null
                        }
                        {
                            ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>{this.lookDetail(text,2)}}>查看</Button>:null
                        }
                        {
                            ishasBtn(this.props.location.state,'删除')?
                            <Popconfirm
                                title={`是否确定删除【${text.name}】`}
                                onConfirm={()=>{this.delete(text)}}
                                okText="确 定"
                                cancelText="取 消">
                                <Button className="goldLink" type="link" size="small" style={{display:(text.status==0||text.status==4)?'':'none'}}>删除</Button>
                            </Popconfirm>:null
                        }
					</span>
			},
        ],
        loading:false,
        status:'',
        type:'',
        name:'',
        listData:[],
        total:0,
        pageNum:1,
        pageSize:10,
        typeOption:[],
        childTypeoptions:[],
        stausOption:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'新增',
                value:0,
            },{
                label:'启用审核中',
                value:1,
            },{
                label:'启用',
                value:2,
            },{
                label:'禁用审核中',
                value:3,
            },{
                label:'禁用',
                value:4,
            }
        ],
    }
	UNSAFE_componentWillMount(){
        this.getList();
        this.getTypeList();
    }
    delete = (row) => {
        let operateUser = JSON.parse(window.localStorage.getItem('user')).id
		API.GET(`/${API.ApiPath}/v1/approval/model/delete`,{
            modelId:row.id,
            operationUserId:operateUser,
		}).then(res=>{
            if(res.code=='000000'){
                this.getList();
				message.success('操作成功')
			}else{
				message.error(res.msg)
			}
		})
    }
    startStop = (row,status) => {
        this.$DetailMsg.openDialog(row,status);
    }
    verify = (row,status) => {
        this.$WorkflowVerify.openDialog(row,status);
    }
	getTypeList = ()=>{
		API.GET(`/${API.ApiPath}/v1/approval/model/type`).then(res=>{
            if(res.code=='000000'){
                let objKeys = Object.keys(res.data||{});
                let arr = [];
                let newArr = [{
                    label:'全部',
                    value:'',
                }];
                (objKeys || []).map(item=>{
                    newArr.push({
                        label:res.data[item],
                        value:item,
                    })
                    arr.push({
                        label:res.data[item],
                        value:item,
                    })
                })
                this.setState({
                    typeOption:newArr,
                    childTypeoptions:arr,
                })
			}else{
				message.error(res.msg)
			}
		})
	}
	getList = ()=>{
        let companyId = JSON.parse(window.localStorage.getItem('user')).companyId
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/approval/model/list`,{
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            companyId:companyId,
            status:this.state.status,
            type:this.state.type,
            name:this.state.name,
		}).then(res=>{
            this.setState({
                loading:false,
            })
            if(res.code=='000000'){
                this.setState({
                    listData:res.data.list||[],
                    total:res.data.total || 0,
                })
			}else{
                this.setState({
                    listData:[],
                    total:0,
                })
				message.error(res.msg)
			}
		})
    }
    search = () => {
        this.setState({
            pageNum:1,
        },()=>this.getList())
    }
    handleStateChange = value => {
        this.setState({
            status:value,
        })
    }
    nameChange = event => {
        this.setState({
            name:event.target.value,
        })
    }
    pageChange = page => {
        this.setState({
            pageNum:page,
        },()=>this.getList());
    }
    handleTypeChange = (value) => {
        this.setState({
            type:value,
        })
    }
    lookDetail = (text,status) => {
        this.$DetailMsg.openDialog(text,status);
    }
	addItem = (type,text) => {
		if(type===1){
            this.$NewEdit.openDialog(type);
		}else if(type===2){
            this.$NewEdit.openDialog(type,text);
		}
	}
	render(){
		return (
			<div className="workflowList">
                <Card bordered={false}  className="common_cardStyle">
                    <Row>
                        <Form layout="inline">
                            <Col>
                                <Form.Item label="名称">
                                    <Input placeholder="请输入工作流名称查询" value={this.state.name} onChange={this.nameChange}/>
                                </Form.Item>
                            </Col>
                            <Col>
                                <Form.Item label="流程类型：">
                                    <Select defaultValue="全部" onChange={this.handleTypeChange} value={this.state.type}>
                                        {
                                            this.state.typeOption.map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col>
                                <Form.Item label="状态：">
                                    <Select defaultValue="全部" onChange={this.handleStateChange} value={this.state.status}>
                                        {
                                            this.state.stausOption.map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col>
                                <Button onClick={this.search} className="goldBtn">查询</Button>
                            </Col>
                            <Col style={{position:'absolute',right:'20px'}}>
                                <Button onClick={()=>{this.addItem(1)}} className="goldBorderBtn">新增</Button>
                            </Col>
                        </Form>
                    </Row>
                </Card>
                <Row style={{marginBottom:20,padding:'0 20px'}}>
                    <Col span={24}>
                        <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                            <Table rowKey={e => e.id} className="common_table" columns={this.state.list} dataSource={this.state.listData} pagination={false} scroll={{ x: 1500 }} rowClassName={(record, index) => tableStyleFun(index)}/>
                        </Spin>
                    </Col>
				</Row>
                <Row style={{textAlign:'right',padding:'0 20px'}}>
                    <Col span={24}>
                        <Pagination showTotal={total=>`共${total}条`} defaultCurrent={1} current={this.state.pageNum} total={this.state.total} pageSize={this.state.pageSize} showSizeChanger={false} onChange={this.pageChange}/>                    
                    </Col>
				</Row>
                <NewEdit onRef={(ref)=> {this.$NewEdit=ref}} typeOption={this.state.childTypeoptions} getOuterList={this.getList}/>
                <DetailMsg onRef={(ref)=> {this.$DetailMsg=ref}} getOuterList={this.getList}/>
                <WorkflowVerify onRef={(ref)=> {this.$WorkflowVerify=ref}} getOuterList={this.getList}/>
			</div>
		)
    }
}
export default withRouter(WorkFlowList)
