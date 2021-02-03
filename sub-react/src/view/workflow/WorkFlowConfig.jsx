import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Pagination, Modal, Input, Popconfirm, Card } from 'antd';
import { tableStyleFun } from '@public/'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import '@assets/css/AddNewNode.scss';
import '@assets/css/public.scss';
import * as API from '@api/index'
class WorkFlowConfig extends Component {
    formRef = React.createRef()
    state = {
        list: [
            {
                title: '序号',
                dataIndex: 'id',
                key: 'id',
                width:150,
            },
            {
                title: '自定义条件名称',
                dataIndex: 'name',
                key: 'name',
                width:150,
            },
            {
                title: '条件类型',
                dataIndex: 'conditionTypeStr',
                key: 'conditionTypeStr',
                width:150,
            },
            {
                title: '业务编码',
                dataIndex: 'code',
                key: 'code',
                width:150,
            },
            {
                title: '状态',
                dataIndex: 'statusStr',
                key: 'statusStr',
                width:150,
            },
			{
				title: '操作',
				dataIndex: '',
				key: 'id',
                width:200,
                fixed: 'right',
				render: (text,index) => 
					<span key={index}>
                        {
                            ishasBtn(this.props.location.state,'编辑')?<Button type="link" className="goldLink" size="small" onClick={()=>{this.addItem(2,text)}} style={{display:text.status==1?'':'none'}}>编辑</Button>:null
                        }
						{
                            ishasBtn(this.props.location.state,'启用')?
                            <Popconfirm
                                title={`是否确定启用【${text.name}】`}
                                onConfirm={()=>{this.startStop(true,text)}}
                                okText="确 定"
                                cancelText="取 消">
                                <Button type="link" className="goldLink" size="small" style={{display:text.status==1?'':'none'}}>启用</Button>
                            </Popconfirm>:null
                        }
                        {
                            ishasBtn(this.props.location.state,'禁用')?
                            <Popconfirm
                                title={`是否确定禁用【${text.name}】`}
                                onConfirm={()=>{this.startStop(false,text)}}
                                okText="确 定"
                                cancelText="取 消">
                                <Button type="link" className="goldLink" size="small" style={{display:text.status==0?'':'none'}}>禁用</Button>
                            </Popconfirm>:null
                        }
					</span>
			},
        ],
        loading:false,
        listData:[],
        total:0,
        pageNum:1,
        pageSize:10,
        visible:false,
        title:'新增',
        row:'',
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
    pageChange = page => {
        this.setState({
            pageNum:page,
        },()=>this.getList())
    }
	getList = ()=>{
        this.setState({
            loading:true,
        })
        let companyId = JSON.parse(window.localStorage.getItem('user')).companyId
		API.POST(`/${API.ApiPath}/v1/approval/model/condition/list`,{
			pageNum:this.state.pageNum,
            pageSize:this.state.pageSize,
            companyId:companyId,
            status:this.state.status,
            wfType:'',
            status:'',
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
	addItem = async (type,text) => {
        let title = type==1?'新增':'编辑'
        await this.formRef.current.resetFields();
        if(type===2){
            await this.formRef.current.setFieldsValue({
                name:text.name,
                conditionType:text.code,
            })
        }
        this.setState({
            visible: true,
            title:title,
            row:text,
        })
    }
    startStop = (status,row) => {
        let loginUser = JSON.parse(window.localStorage.getItem('user'))
        API.GET(`/${API.ApiPath}/v1/approval/model/enable/condition`,{
            exitConditionId:row.id,
            enable:status,
            operationUserId:loginUser.id,
        }).then(res=>{
            if(res.code=='000000'){
                this.getList()
                message.success(res.msg)
            }else{
                message.error(res.msg)
            }
        })

    }
	formSubmits = async() => {
        try{
            const values = await this.formRef.current.validateFields();
            let loginUser = JSON.parse(window.localStorage.getItem('user'))
            let id = this.state.title=='新增'?'':this.state.row.id;
            API.POST(`/${API.ApiPath}/v1/approval/model/add/condition`,{
                id:id,
                name:values.name,
                conditionType:'STR',
                code:values.conditionType,
                companyId:loginUser.companyId,
                operationUserId:loginUser.id,
            }).then(res=>{
                if(res.code=='000000'){
                    this.getList()
                    this.setState({
                        visible: false,
                  });
                    message.success(res.msg)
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
		return (
			<div>
                <Card bordered={false}  style={{marginBottom:'20px'}} className="common_cardStyle">
                    <Row>
                        <Col span={24} style={{textAlign:'right'}}>
                            <Button onClick={()=>{this.addItem(1)}} className="goldBtn">新增</Button>
                        </Col>
                    </Row>
                </Card>
                <Row style={{marginBottom:20,padding:'0 20px'}}>
                    <Col span={24}>
                        <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                            <Table rowKey={e => e.id} rowKey={e => e.id} className="common_table" columns={this.state.list} dataSource={this.state.listData} pagination={false} rowClassName={(record, index) => tableStyleFun(index)}/>
                        </Spin>
                    </Col>
				</Row>
                <Row style={{textAlign:'right',padding:'0 20px'}}>
                    <Col span={24}>
                        <Pagination showTotal={total=>`共${total}条`} defaultCurrent={1} current={this.state.pageNum} total={this.state.total} pageSize={this.state.pageSize} showSizeChanger={false} onChange={this.pageChange}/>                    
                    </Col>
				</Row>
                <Modal className="moDalF4bg AddNewNode"  title={this.state.title} forceRender visible={this.state.visible} onOk={this.formSubmits} onCancel={this.closeDialogs}style={{Width:'540px'}}
                    footer={[
                        <Button className="defaultBtn" onClick={this.closeDialogs}>取消</Button>,
                        <Button className="goldBtn" onClick={this.formSubmits}>确定</Button>,
                    ]}>
                    <Form ref={this.formRef} labelCol={{ span: 9 }} wrapperCol={{ span: 12 }} name="basic" onFinish={this.formSubmits} style={{marginTop:'20px'}}>
                        <Row>
                            <Col span={24}>
                                <Form.Item label="自定义条件名称：" name="name" rules={[{ required: true, message: '条件名称不能为空' }]}>
                                    <Input/>
                                </Form.Item>
                            </Col>
                        </Row>       
                        <Row>
                            <Col span={24}>
                                <Form.Item label="业务编码：" name="conditionType" rules={[{ required: true, message: '业务编码不能为空' }]} scroll={{ x: 1500 }}>
                                    <Input/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                </Modal>
			</div>
		)
    }
}
export default withRouter(WorkFlowConfig)
