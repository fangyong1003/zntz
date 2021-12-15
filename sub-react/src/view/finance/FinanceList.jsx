import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Modal } from 'antd';
import FinanceDetail from '@view/finance/FinanceDetail.jsx'
import WarrentDetail from '@view/warrant/WarrentDetail.jsx'
import MortgageDetail from '@view/warrant/MortgageDetail.jsx'
import PledgeDetail from '@view/warrant/PledgeDetail.jsx'
import ReliveDetail from '@view/warrant/ReliveDetail.jsx'
import WorkFlowRecord from '@/components/workFlow/WorkFlowRecord.jsx'
import { tableStyleFun, formatDate } from '@public/'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import * as API from '@api/index'
import '@assets/css/public.scss'
class FinanceList extends Component {
    searchFormRef = React.createRef()
    state = {
        list: [
            {
                title: '编号',
                dataIndex: 'expenseNo',
                key: 'expenseNo',
                width:100,
            },
            {
                title: '标题',
                dataIndex: 'title',
                key: 'title',
                width:150,
            },
            {
                title: '收款单位',
                dataIndex: 'bankAccountName',
                key: 'bankAccountName',
                width:200,
                render:(text,record,index)=><>
                    {
                        (record.detailList||[]).map(item=><p>{item.incomeCustomerName}</p>)
                    }
                </>
            },
            {
                title: '用款金额（元）',
                width:150,
                render:(text,record,index)=><div>
                    {
                        (record.detailList||[]).map(item=><div>{item.amount}</div>)
                    }
                </div>
            },
            {
                title: '账号',
                dataIndex: 'incomeAccountNo',
                key: 'incomeAccountNo',
                width:180,
                render:(text,record,index)=><>
                    {
                        (record.detailList||[]).map(item=><p>{item.incomeAccountNo}</p>)
                    }
                </>
            },
            {
                title: '用款日期',
                dataIndex: 'paymentTime',
                key: 'paymentTime',
                width:100,
                render:(text,record,index)=>formatDate(record.paymentTime)
            },
            {
                title: '状态',
                dataIndex: 'statusStr',
                key: 'statusStr',
                width:100,
            },
            {
                title: '操作',
                width:100,
                fixed: 'right',
                render:(text,record,index)=> ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>:null
            },
        ],
        loading:false,
        listData:[],
        total:0,
        pageNum:1,
        pageSize:10,
        searchFormValue:{
            searchName:'',
        },
        showToggle:1,
        rowData:'',
        detail:'',
        detailMsg:'',
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
    lookWarrentDetail = record =>{
		API.POST(`/${API.ApiPath}/v1/warrant/detail`,{warrantNo:record.warrantNo}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    detailMsg:res.data,
                })
			}else{
                message.error(res.msg);
                this.setState({
                    detailMsg:'',
                })
			}
		})
        this.setState({
            warrentVisible:true,
        })
    }
    closeWarrant = () => {
        this.setState({
            warrentVisible:false,
        })
    }
	getList = () =>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/finance/expense/list`,{
            enablePaging:true,
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            searchName:this.state.searchFormValue.searchName,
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
            searchName:'',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    lookDetail = record =>{
        this.setState({
            showToggle:2,
            rowData:record,
        },()=>{
            if(this.state.showToggle==true){
                this.$Records.getList(record.processId);
                API.GET(`/${API.ApiPath}/v1/finance/expense/view/no`,{financeExpenseNo:record.expenseNo}).then(res=>{
                    if(res.code=='000000'){
                        this.setState({
                            detail:res.data
                        })
                    }else{
                        message.error(res.msg)
                    }
                })
            }
        })
    }
    cancelModal = () => {
        this.setState({
            showToggle:1
        })
    }
	render(){
		return (
			<div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Card bordered={false}  style={{marginBottom:'20px'}} className="common_cardStyle">
                        <Row>
                            <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search}>
                                <Col>
                                    <Form.Item name="searchName">
                                        <Input placeholder="请输入编号/收款单位查询"/>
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
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==2?'':'none'}`}}>
                    <p className="fullScreenTitle">查看担保品</p>
                    <FinanceDetail detailMsg={this.state.detail} warrantFun={this.lookWarrentDetail}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancelModal}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <WorkFlowRecord onRef={ref => this.$Records=ref}/>
                </div>
                <Modal title="担保品详情" forceRender visible={this.state.warrentVisible} style={{minWidth:'960px'}} onCancel={this.closeWarrant}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeWarrant}>关 闭</Button>,
                    ]}>
                    {/* 抵押 */}
                    {
                        this.state.detailMsg.type=='MORTGAGE'?<MortgageDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {/* 质押 */}
                    {
                        this.state.detailMsg.type=='PLEDGE'?<PledgeDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {/* 保证 */}
                    {
                        this.state.detailMsg.type=='WARRANT'?<WarrentDetail detailMsg={this.state.detailMsg}/>:null
                    }
                    {/* 解除查看 */}
                    {
                        this.state.detailMsg.relieveDetail&&this.state.detailMsg.relieveDetail.applyTime?<ReliveDetail detailMsg={this.state.detailMsg}/>:null
                    }
                </Modal>
            </div>
		)
    }
}
export default withRouter(FinanceList)
