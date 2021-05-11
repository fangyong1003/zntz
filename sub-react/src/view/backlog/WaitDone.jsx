import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Select, DatePicker } from 'antd';
import { tableStyleFun } from '@public/'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import Records from '@/components/workFlow/Records.jsx'
import * as API from '@api/index'
import '@assets/css/public.scss'
import moment from 'moment';
const { Option } = Select;
class WaitDone extends Component {
    searchFormRef = React.createRef()
    state = {
        list: [
            {
                title: '序号',
                dataIndex: 'businessPrimaryKey',
                key: 'businessPrimaryKey',
                width:100,
            },
            {
                title: '业务类型',
                dataIndex: 'typeStr',
                key: 'typeStr',
                width:150,
            },
            {
                title: '流程名称',
                dataIndex: 'title',
                key: 'title',
                width:350,
            },
            {
                title: '申请人',
                dataIndex: 'applyName',
                key: 'applyName',
                width:100,
            },
            {
                title: '申请时间',
                dataIndex: 'startTime',
                key: 'startTime',
                width:180,
            },
            {
                title: '接收时间',
                dataIndex: 'executeTime',
                key: 'executeTime',
                width:180,
            },
            {
                title: '处理时间',
                dataIndex: 'taskStartTime',
                key: 'taskStartTime',
                width:180,
            },
            {
                title: '当前节点耗时',
                dataIndex: 'totalTime',
                key: 'totalTime',
                width:150,
            },
            {
                title: '操作',
                width:120,
                fixed: 'right',
                render:(text,record,index) => <>
                    {
                        ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small">查看</Button>:null
                    }
                    <Button type="link" className="goldLink" size="small">查看</Button>
                </>
            },
        ],
        loading:false,
        listData:[],
        total:0,
        pageNum:1,
        pageSize:10,
        typeOption:[],
        searchFormValue:{
            type:'',
            searchName:'',
            applyName:'',
            startDate:'',
            endDate:'',
            handleStartDate:'',
            handleEndDate:'',
        },
        showToggle:1,
        rowData:'',
    }
	UNSAFE_componentWillMount(){
        this.getTypeList();
        this.getList();
    }
    getTypeList = ()=>{
		API.GET(`/${API.ApiPath}/v1/approval/model/type`).then(res=>{
            if(res.code=='000000'){
                let objKeys = Object.keys(res.data);
                let newArr = [{
                    label:'全部',
                    value:'',
                }];
                (objKeys || []).map(item=>{
                    newArr.push({
                        label:res.data[item],
                        value:item,
                    })
                })
                this.setState({
                    typeOption:newArr,
                })
			}else{
				message.error(res.msg)
			}
		})
	}
	getList = ()=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/my/work/complete/list`,{
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            searchName:this.state.searchFormValue.searchName,
            type:this.state.searchFormValue.type,
            applyName:this.state.searchFormValue.applyName,
            startDate:this.state.searchFormValue.startDate?`${moment(this.state.searchFormValue.startDate).format('YYYY-MM-DD')} 23:59:59`:'',
            endDate:this.state.searchFormValue.endDate?`${moment(this.state.searchFormValue.endDate).format('YYYY-MM-DD')} 00:00:00`:'',
            handleStartDate:this.state.searchFormValue.handleStartDate?`${moment(this.state.searchFormValue.handleStartDate).format('YYYY-MM-DD')} 23:59:59`:'',
            handleEndDate:this.state.searchFormValue.handleEndDate?`${moment(this.state.searchFormValue.handleEndDate).format('YYYY-MM-DD')} 00:00:00`:'',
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
    search = async () => {
        const values = await this.searchFormRef.current.getFieldsValue()
        this.setState({
            searchFormValue:values,
            pageNum:1,
        },()=>this.getList())
    }
    pageChange = page => {
        this.setState({
            pageNum:page,
        },()=>this.getList())
    }
    reset = () => {
        let clearForm = {
            type:'',
            customerName:'',
            searchName:'',
            type:'',
            applyName:'',
            startDate:'',
            endDate:'',
            handleStartDate:'',
            handleEndDate:'',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    lookDetail = record => {
        this.$DetailRecords.getList(record.processId);
    }
    toVerify = record => {
        this.$VerifyRecords.getList(record.processId);
    }
    closeModal = () =>{
        this.setState({
            showToggle:1,
            rowData:'',
        })
    }
	render(){
		return (
			<div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Card bordered={false}  style={{marginBottom:'20px'}} className="common_cardStyle">
                        <Row>
                            <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                <Col>
                                    <Form.Item label="流程类型：" name="type">
                                        <Select allowClear={true}>
                                            {
                                                this.state.typeOption.map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                            }
                                            
                                        </Select> 
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Form.Item label="流程名称：" name="searchName">
                                        <Input placeholder="请输入流程名称"/>
                                    </Form.Item>
                                </Col>
                                <Col style={{marginBottom:'5px'}}>
                                    <Form.Item label="申请人：" name="applyName">
                                        <Input placeholder="请输入申请人名称"/>
                                    </Form.Item>
                                </Col>
                                <Col style={{marginBottom:'5px'}}>
                                    <Form.Item label="申请时间：">
                                        <Form.Item style={{display:"inline-block"}} name="startDate">
                                            <DatePicker placeholder="开始日期" format="YYYY-MM-DD"/>
                                        </Form.Item>
                                        <span style={{lineHeight:'40px',margin:'0 10px 0 -6px'}}>-</span>
                                        <Form.Item style={{display:"inline-block"}} name="endDate">
                                            <DatePicker placeholder="结束日期" format="YYYY-MM-DD"/>
                                        </Form.Item>
                                    </Form.Item>
                                </Col>
                                <Col style={{marginBottom:'5px'}}>
                                    <Form.Item label="处理时间：">
                                        <Form.Item style={{display:"inline-block"}} name="handleStartDate">
                                            <DatePicker placeholder="开始日期" format="YYYY-MM-DD"/>
                                        </Form.Item>
                                        <span style={{lineHeight:'40px',margin:'0 10px 0 -6px'}}>-</span>
                                        <Form.Item style={{display:"inline-block"}} name="handleEndDate">
                                            <DatePicker placeholder="结束日期" format="YYYY-MM-DD"/>
                                        </Form.Item>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Button onClick={this.search} className="goldBtn">查询</Button>
                                </Col>
                                <Col>
                                    <Button onClick={this.reset} className="defaultBtn">重置</Button>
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
                </div>
                <div style={{display:`${this.state.showToggle==2?'':'none'}`}}>
                    <p className="fullScreenTitle">查看</p>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closeModal}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <Records onRef={ref => this.$DetailRecords=ref}/>
                </div>
                <div style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">审批</p>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closeModal}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <Records onRef={ref => this.$VerifyRecords=ref}/>
                </div>
			</div>
		)
    }
}
export default withRouter(WaitDone)
