import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Select } from 'antd';
import AccountDetail from '@view/finance/AccountDetail.jsx'
import { tableStyleFun } from '@public/'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { Option } = Select;
export default class AccountList extends Component {
    searchFormRef = React.createRef()
    state = {
        list: [
            {
                title: '账户类型',
                dataIndex: 'typeStr',
                key: 'typeStr',
                width:150,
            },
            {
                title: '客户名称',
                dataIndex: 'customerName',
                key: 'customerName',
                width:150,
            },
            {
                title: '户名',
                dataIndex: 'bankAccountName',
                key: 'bankAccountName',
                width:150,
            },
            {
                title: '开户行名称/券商名称',
                dataIndex: 'bankName',
                key: 'bankName',
                width:150,
            },
            {
                title: '银行账号/资金账号',
                dataIndex: 'bankAccountNo',
                key: 'bankAccountNo',
                width:180,
            },
            {
                title: '银企支付',
                dataIndex: 'direct',
                key: 'direct',
                width:100,
            },
            {
                title: '操作',
                dataIndex: '',
                key: 'id',
                width:100,
                render:(
                    (text,record,index)=>{
                        <div>
                            <Button type="link" className="goldLink" size="small" onClick={()=>this.add(2,record)}>编辑</Button>
                            <Button type="link" className="goldLink" size="small" onClick={()=>this.toggleModal(record)}>查看</Button>
                            <Button type="link" className="goldLink" size="small" onClick={()=>this.delete(record)}>删除</Button>
                        </div>
                    }
                )
            },
        ],
        loading:false,
        listData:[],
        total:0,
        pageNum:1,
        pageSize:10,
        typeOption:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'银行账户-一般户',
                value:'BGA',
            },
            {
                label:'银行账户-基本户',
                value:'BBA',
            },
            {
                label:'银行账户-监管户',
                value:'BSA',
            },
            {
                label:'证券账户',
                value:'SA',
            },
            {
                label:'银行账户-虚拟户',
                value:'BVA',
            },
        ],
        searchFormValue:{
            type:'',
            customerName:'',
        },
        showToggle:true,
        rowData:'',
    }
	UNSAFE_componentWillMount(){
        this.getList(1);
    }
	getList = (page)=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/account`,{
			pageNum:page || 1,
            pageSize:this.state.pageSize,
            customerName:this.state.searchFormValue.customerName,
            type:this.state.searchFormValue.type,
		}).then(res=>{
            this.setState({
                loading:false,
            })
            if(res.code=='000000'){
                this.setState({
                    listData:res.data.list||[],
                    total:res.data.total || 0,
                    pageNum:page || 1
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
        const values = await this.searchFormRef.current.getFieldsValue('searchform')
        this.setState({
            searchFormValue:values,
        })
        this.getList(1);
    }
    pageChange = page => {
        this.setState({
            pageNum:page,
        })
        this.getList(page);
    }
    toggleModal = record =>{
        this.setState({
            showToggle:!this.state.showToggle,
            rowData:record,
        })
    }
    reset = () => {
        this.setState({
            searchFormValue:{
                type:'',
                customerName:'',
            }
        })
    }
    add = (type,record) => {

    }
    delete = (record) => {
        
    }
	render(){
		return (
			<div>
                {
                    this.state.showToggle?
                    <div>
                        <Card bordered={false} hoverable={true} style={{marginBottom:'20px'}} className="common_cardStyle">
                            <Row>
                                <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{type:''}}>
                                    <Col>
                                        <Form.Item label="名称" name="customerName">
                                            <Input placeholder="请输入客户名称查询"/>
                                        </Form.Item>
                                    </Col>
                                    <Col>
                                        <Form.Item label="账户类型：" name="type">
                                            <Select allowClear={true}>
                                                {
                                                    this.state.typeOption.map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                                }
                                                
                                            </Select> 
                                        </Form.Item>
                                    </Col>
                                    <Col>
                                        <Button onClick={this.search} className="goldBtn">查询</Button>
                                        <Button onClick={this.reset} className="goldBtn">重置</Button>
                                    </Col>
                                    <Col>
                                        <Button onClick={this.add(1)} className="goldBtn">新增</Button>
                                    </Col>
                                </Form>
                            </Row>
                        </Card>
                        <Row style={{marginBottom:20}}>
                            <Col span={24}>
                                <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                                    <Table className="common_table" columns={this.state.list} dataSource={this.state.listData} pagination={false} scroll={{ x: 1500 }} rowClassName={(record, index) => tableStyleFun(index)}/>
                                </Spin>
                            </Col>
                        </Row>
                        <Row style={{textAlign:'right'}}>
                            <Col span={24}>
                                <Pagination showTotal={total=>`共${total}条`} hideOnSinglePage={true} current={this.state.pageNum} total={this.state.total} pageSize={this.state.pageSize} showSizeChanger={false} onChange={this.pageChange}/>                    
                            </Col>
                        </Row>
                    </div>:
                    <div className="fullScreenModal">
                        <p className="fullScreenTitle">查看</p>
                        <AccountDetail rowData={this.state.rowData}/>
                        <div className="FuscreenFooter">
                            <Button className="defaultBtn" onClick={this.toggleModal}>取 消</Button>
                            <Button className="goldBtn" onClick={this.toggleModal}>确 认</Button>
                        </div>
                    </div>
                }
			</div>
		)
    }
}
