import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Select } from 'antd';
import AccountDetail from '@view/finance/AccountDetail.jsx'
import Records from '@/components/workFlow/Records.jsx'
import { tableStyleFun } from '@public/'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { Option } = Select;
class AccountList extends Component {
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
                dataIndex: 'directName',
                key: 'directName',
                width:100,
            },
            {
                title: '操作',
                width:100,
                fixed: 'right',
                render:(text,record,index) => ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.toggleModal(record)}>查看</Button>:null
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
        showToggle:false,
        rowData:'',
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
	getList = ()=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/account/list`,{
			pageNum:this.state.pageNum || 1,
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
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    toggleModal = record =>{
        // if(this.state.showToggle==false){
        //     this.$Records.getList(record.processId);
        // }
        this.setState({
            showToggle:!this.state.showToggle,
            rowData:record||'',
        })
    }
	render(){
		return (
			<div>
                <div style={{display:`${this.state.showToggle?'none':''}`}}>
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
                <div className="fullScreenModal" style={{display:`${this.state.showToggle?'':'none'}`}}>
                    <p className="fullScreenTitle">查看</p>
                    <AccountDetail rowData={this.state.rowData} type={2}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.toggleModal}>关 闭</Button>
                    </div>
                    {/* <p className="fullScreenTitle">审批记录</p> */}
                    {/* <Records onRef={ref => this.$Records=ref}/> */}
                </div>
			</div>
		)
    }
}
export default withRouter(AccountList)
