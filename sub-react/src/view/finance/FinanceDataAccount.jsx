import React, {Component} from 'react'
import {Row, Col, Table, Spin, Button, Form, Input, Card, Pagination, DatePicker, Divider } from 'antd';
import moment from 'moment';
import { tableStyleFun, formatDate } from '@public/'
import * as echarts from 'echarts';
import * as API from '@api/index'
import '@assets/css/public.scss'
import '@assets/css/financeDataAccount.scss'
export default class FinanceDataAccount extends Component {
    state = {
        bankColumns:[
            {
                title: '银行名称',
                dataIndex: 'name',
                key: 'name',
                width:'50%',
            },
            {
                title: '总金额',
                dataIndex: 'value',
                key: 'value',
                width:'50%',
            },
        ],
        curColumns:[
            {
                title: '单位名称',
                dataIndex: 'name',
                key: 'name',
                width:'50%',
            },
            {
                title: '账户余额',
                dataIndex: 'value',
                key: 'value',
                width:'50%',
            },
        ],
        list: [
            {
                title: '公司名称',
                dataIndex: 'customerName',
                key: 'customerName',
                width:150,
            },
            {
                title: '当日增加（元）',
                dataIndex: 'incomeTotalAmount',
                key: 'incomeTotalAmount',
                width:150,
            },
            {
                title: '当日减少（元）',
                dataIndex: 'expendTotalAmount',
                key: 'expendTotalAmount',
                width:150,
            },
            {
                title: '余额（元）',
                dataIndex: 'balance',
                key: 'balance',
                width:150,
            },
        ],
        loading:false,
        listData:[],
        curPieData:[],
        curListData:[],
        bankPieData:[],
        bankListData:[],
        listData:[],
        pageNum:1,
        pageSize:10,
        total:0,
        dateValue:'',
        curAmount:0,
        bankAmount:0,
        totalOne:0,
        totalTwo:0,
    }
    componentDidMount(){
    }
	UNSAFE_componentWillMount(){
        this.setState({
            dateValue: formatDate(new Date().getTime()-86400000),
            curAmount:0,
            bankAmount:0,
        },()=>{
            this.getList(1);
        })
    }
    chartsOne = () => {
        var myChart = echarts.init(document.getElementById('chartsOne'),'light');
        let option = {
            tooltip: {
                trigger: 'item',
                formatter:function(obj){
                    if(obj.name.includes('其他')){
                        return obj.name.split(',').join('<br/>');
                    }else{
                        return `${obj.name}  ￥${obj.value}`
                    }
                },
            },
            title: {
                zlevel: 0,
                text: ['{name|账户余额}','{value|' + `￥${this.state.totalOne}` + '}'].join('\n'),
                x: '35%',
                y: 'center',
                textAlign:'center',
                textStyle: {
                    rich: {
                        value: {
                            color: '#5D5D5D',
                            fontSize: 16,
                            lineHeight: 40,
                            fontWeight: 'bold',
                        },
                        name: {
                            color: '#5D5D5D',
                            fontSize:14,
                            lineHeight: 30,
                            
                        },
                    },
                },
            },
            legend: {
                orient: 'vertical',
                top: 'center',
                right: '5%',
                textStyle:{
                    fontSize: '14px',
                    color: '#8C8C8C',
                },
                formatter:function(name){
                    if(name.includes('其他')){
                        return '其他'
                    }else{
                        return name
                    }
                }
            },
            series: [{
                type: "pie",
                radius: ['40%', '70%'],
                avoidLabelOverlap: false,
                right: '30%',
                label: {
                    normal: {
                        show: false,
                        position: 'center'
                    },
                    emphasis: {
                        show: false,
                        textStyle: {
                            fontSize: '14',
                            fontWeight: 'bold'
                        }
                    }
                },
                labelLine: {
                    normal: {
                        show: false
                    }
                },
                data: this.state.curPieData || [],
                itemStyle: {
                    borderRadius: 10,
                    borderColor: '#fff',
                    borderWidth: 2
                }
            }]
        };
        myChart.setOption(option);
    }
    chartsTwo = () => {
        var myChart = echarts.init(document.getElementById('chartsTwo'),'light');
        let option = {
            tooltip: {
                trigger: 'item',
                formatter:function(obj){
                    if(obj.name.includes('其他')){
                        return obj.name.split(',').join('<br/>');
                    }else{
                        return `${obj.name}  ￥${obj.value}`
                    }
                },
            },
            title: {
                zlevel: 0,
                text: ['{name|存量余额}','{value|' + `￥${this.state.totalTwo}` + '}'].join('\n'),
                x: '35%',
                y: 'center',
                textAlign:'center',
                textStyle: {
                    rich: {
                        value: {
                            color: '#5D5D5D',
                            fontSize: 16,
                            lineHeight: 40,
                            fontWeight: 'bold',
                        },
                        name: {
                            color: '#5D5D5D',
                            fontSize:14,
                            lineHeight: 30,
                            
                        },
                    },
                },
            },
            legend: {
                orient: 'vertical',
                top: 'center',
                right: '5%',
                textStyle:{
                    fontSize: '14px',
                    color: '#8C8C8C',
                },
                formatter:function(name){
                    if(name.includes('其他')){
                        return '其他'
                    }else{
                        return name
                    }
                }
            },
            series: [{
                type: "pie",
                radius: ['40%', '70%'],
                avoidLabelOverlap: false,
                right: '30%',
                label: {
                    normal: {
                        show: false,
                        position: 'center'
                    },
                    emphasis: {
                        show: false,
                        textStyle: {
                            fontSize: '14',
                            fontWeight: 'bold'
                        }
                    }
                },
                labelLine: {
                    normal: {
                        show: false
                    }
                },
                data: this.state.bankPieData || [],
                itemStyle: {
                    borderRadius: 10,
                    borderColor: '#fff',
                    borderWidth: 2
                }
            }]
        };
        myChart.setOption(option);
    }
    pageChange = page => {
        this.setState({
            pageNum:page,
        },()=>this.getList());
    }
    dateChange = async value => {
        this.setState({
            dateValue: moment(value).format('YYYY-MM-DD'),
            curAmount:0,
            bankAmount:0,
            pageNum:1,
        },()=>{
            this.getList(1);
        })
    }
	getList = type => {
        if(this.state.dateValue==''||this.state.dateValue==undefined) return
        this.setState({
            loading:true,
        })
        setTimeout(()=>{
            API.POST(`/${API.ApiPath}/v1/finance/statistics/list`,{
                searchTime:this.state.dateValue,
                pageNum:this.state.pageNum,
                pageSize:this.state.pageSize,
            }).then(res=>{
                if(type==1){
                    this.getCurList(1);
                    this.getBankList(1);
                }
                this.setState({
                    loading:false,
                })
                if(res.code=='000000'){
                    this.setState({
                        listData:res.data.list || [],
                        total:res.data.total || 0
                    })
                }else{
                    this.setState({
                        listData:[],
                        total:0,
                    })
                }
            })
        },5000)
    }
	getCurList = (type,e) => {
        let amount = 0;
        if(type==1){
            amount = this.state.curAmount;
        }else{
            amount = e.target.value;
        }
        this.setState({
            curAmount:amount
        },()=>{
            if(this.state.dateValue==='' || this.state.dateValue==undefined || this.state.curAmount==='' || this.state.curAmount==undefined) return
            API.GET(`/${API.ApiPath}/v1/finance/statistics/cutomer/balance`,{
                searchTime:this.state.dateValue,
                amount:this.state.curAmount,
            }).then(res=>{
                if(res.code=='000000'){
                    let arr = [];
                    let arrs = [];
                    let countTotal = 0;
                    let tempArr = [];
                    (res.data || []).forEach(element => {
                        if(element.typeFlag==0){//符合条件
                            arr.push({
                                name:element.customerName,
                                value:element.amount,
                            })
                            arrs.push({
                                name:element.customerName,
                                value:`￥${element.amount}`,
                            })
                        }else if(element.typeFlag==1){//其他
                            tempArr.push({
                                name:element.customerName,
                                value:element.amount,
                            })
                        }
                        countTotal+=Number(element.amount);
                    });
                    let obj={
                        name:[],
                        value:0,
                    };
                    (tempArr || []).forEach(element => {
                        obj.name.push(`${element.name} ￥${element.value}`);
                        obj.value += Number(element.value);
                    })
                    obj.name.unshift(`其他合计 ￥${obj.value}`)
                    obj.name = obj.name.join(',')
                    arr.push(obj);
                    arrs.push({
                        name:'其他',
                        value:`￥${obj.value}`,
                    })
                    this.setState({
                        curPieData:arr || [],
                        curListData:arrs || [],
                        totalOne:countTotal,
                    },()=>this.chartsOne())
                }else{
                    this.setState({
                        curListData:[],
                        totalOne:0,
                    })
                }
            })
        })
    }
	getBankList = (type,e) => {
        let amount = 0;
        if(type==1){
            amount = this.state.bankAmount;
        }else{
            amount = e.target.value;
        }
        this.setState({
            bankAmount:amount
        },()=>{
            if(this.state.dateValue==='' || this.state.dateValue==undefined || this.state.bankAmount==='' || this.state.bankAmount==undefined) return
            API.GET(`/${API.ApiPath}/v1/finance/statistics/bank/balance`,{
                searchTime:this.state.dateValue,
                amount:this.state.bankAmount,
            }).then(res=>{
                if(res.code=='000000'){
                    let arr = [];
                    let arrs = [];
                    let countTotal = 0;
                    let tempArr = [];
                    (res.data || []).forEach(element => {
                        if(element.typeFlag==0){//符合条件
                            arr.push({
                                name:element.bankName,
                                value:element.amount,
                            })
                            arrs.push({
                                name:element.bankName,
                                value:`￥${element.amount}`,
                            })
                        }else if(element.typeFlag==1){//其他
                            tempArr.push({
                                name:element.bankName,
                                value:element.amount,
                            })
                        }
                        countTotal+=Number(element.amount);
                    });
                    let obj={
                        name:[],
                        value:0,
                    };
                    (tempArr || []).forEach(element => {
                        obj.name.push(`${element.name} ￥${element.value}`);
                        obj.value += Number(element.value);
                    })
                    obj.name.unshift(`其他合计 ￥${obj.value}`)
                    obj.name = obj.name.join(',')
                    arr.push(obj);
                    arrs.push({
                        name:'其他',
                        value:`￥${obj.value}`,
                    })
                    this.setState({
                        bankPieData:arr || [],
                        bankListData:arrs || [],
                        totalTwo:countTotal,
                    },()=>this.chartsTwo())
                }else{
                    this.setState({
                        bankPieData:[],
                        bankListData:[],
                        totalTwo:0,
                    })
                }
            })
        })
    }
    exportExcel = () => {
        let params = new URLSearchParams();
        params.append("searchTime",this.state.dateValue);
		API.downLoad(`/${API.ApiPath}/v1/finance/statistics/list/export`,params)
    }
	render(){
        const disabledDate = current => {//限制可选日期范围
            return current > moment().startOf('day');
        }
		return (
			<div className="financeDataAccount">
                <Card bordered={false}  style={{marginBottom:'20px'}} className="common_cardStyle">
                    <Row>
                        <Form layout="inline" style={{width:'100%'}}>
                            <Col span={12}>
                                <Form.Item>
                                    {/* 默认取值前一天 */}
                                    <DatePicker placeholder="请选择日期" format="YYYY-MM-DD" onChange={this.dateChange} disabledDate={disabledDate} defaultValue={moment(moment().valueOf()-86400000)} style={{width:"160px"}}/>
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Button className="goldBorderBtn" onClick={this.exportExcel} style={{float:'right',padding:'10px 30px',lineHeight:'10px'}}>导出</Button>
                            </Col>
                        </Form>
                    </Row>
                </Card>
                <div style={{padding:'0 20px'}}>
                    <Row style={{marginBottom:20}}>
                        <Col span={24}>
                            <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                                <Table rowKey={e => e.id} className="common_table" columns={this.state.list} dataSource={this.state.listData} pagination={false} rowClassName={(record, index) => tableStyleFun(index)}/>
                            </Spin>
                        </Col>
                    </Row>
                    <Row style={{textAlign:'right',padding:'0 20px'}}>
                        <Col span={24}>
                            <Pagination showTotal={total=>`共${total}条`} defaultCurrent={1} current={this.state.pageNum} total={this.state.total} pageSize={this.state.pageSize} showSizeChanger={false} onChange={this.pageChange}/>                    
                        </Col>
                    </Row>
                    <Divider/>
                    <Row style={{margin:'20px 0'}}>
                        <Col span={12} style={{paddingRight:'10px'}}>
                            <Row>
                                <Col>
                                    <Form className="searchForm">
                                        <Col>
                                            <Form.Item label="设置筛选金额：">
                                                <Input suffix="万元" onChange={e=>this.getCurList(2,e)} value={this.state.curAmount}/>
                                            </Form.Item>
                                        </Col>
                                    </Form>
                                </Col>
                            </Row>
                            <Row>
                                <Col span={24}>
                                    <Card title="活期存款单位分布图（元）" style={{ width: '100%' }} className="datacount_card">
                                        <Row>
                                            <Col span={24}>
                                                <div id="chartsOne" style={{ width: '100%', height: 380 }} ></div>
                                            </Col>
                                        </Row>
                                        <div className="midLine"></div>
                                        <Row>
                                            <Col span={24}>
                                                <Table rowKey={e => e.id} className="common_table common_table_data" columns={this.state.curColumns} dataSource={this.state.curListData} pagination={false} rowClassName={(record, index) => tableStyleFun(index)}/>
                                            </Col>
                                        </Row>
                                    </Card>
                                </Col>
                            </Row>
                        </Col>
                        <Col span={12} style={{paddingLeft:'10px'}}>
                            <Row>
                                <Col>
                                    <Form className="searchForm">
                                        <Col>
                                            <Form.Item label="设置筛选金额：">
                                                <Input suffix="万元" onChange={e=>this.getBankList(2,e)} value={this.state.bankAmount}/>
                                            </Form.Item>
                                        </Col>
                                    </Form>
                                </Col>
                            </Row>
                            <Row>
                                <Col span={24}>
                                    <Card title="活期存款银行分布图（元）" style={{ width: '100%' }} className="datacount_card">
                                        <Row>
                                            <Col span={24}>
                                                <div id="chartsTwo" style={{ width: '100%', height: 380 }} ></div>
                                            </Col>
                                        </Row>
                                        <div className="midLine"></div>
                                        <Row>
                                            <Col span={24}>
                                                <Table rowKey={e => e.id} className="common_table common_table_data" columns={this.state.bankColumns} dataSource={this.state.bankListData} pagination={false} rowClassName={(record, index) => tableStyleFun(index)}/>
                                            </Col>
                                        </Row>
                                    </Card>
                                </Col>
                            </Row>
                        </Col>
                    </Row>
                </div>
			</div>
		)
    }
}
