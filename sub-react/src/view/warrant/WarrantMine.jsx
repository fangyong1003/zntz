import React, {Component} from 'react'
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, Tabs, message, Select, Divider } from 'antd';
import ProjectDetail from '@view/project/ProjectDetail.jsx'
import Records from '@/components/workFlow/Records.jsx'
import PledgeEdit from '@/view/warrant/PledgeEdit.jsx'//质押
import MortgageEdit from '@/view/warrant/MortgageEdit.jsx'//抵押
import WarrantEdit from '@/view/warrant/WarrantEdit.jsx'//保证
import { withRouter } from 'react-router-dom'
import moment from 'moment';
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import * as API from '@api/index'
import { tableStyleFun, filterQueryString } from '@public/'
import '@assets/css/public.scss'
const { TabPane } = Tabs;
const { Option } = Select;
class WarrantList extends Component {
    searchFormRef = React.createRef()
    submitFormRef = React.createRef()
    state = {
        list: [
            {
                title: '担保品编号',
                dataIndex: 'warrantNo',
                key: 'warrantNo',
                width:180,
            },
            {
                title: '项目名称',
                dataIndex: 'projectName',
                key: 'projectName',
                width:150,
            },
            {
                title: '担保类型',
                dataIndex: 'typeStr',
                key: 'typeStr',
                width:120,
            },
            {
                title: '担保人',
                dataIndex: 'customerName',
                key: 'customerName',
                width:100,
            },
            {
                title: '债权人',
                dataIndex: 'creditorCustomerName',
                key: 'creditorCustomerName',
                width:100,
            },
            {
                title: '被担保人',
                dataIndex: 'debtorCustomerName',
                key: 'debtorCustomerName',
                width:100,
            },
            {
                title: '担保金额（元）',
                dataIndex: 'amount',
                key: 'amount',
                width:150,
            },
            {
                title: '担保到期日',
                dataIndex: 'endTime',
                key: 'endTime',
                width:180,
            },
            {
                title: '担保状态',
                dataIndex: 'statusStr',
                key: 'statusStr',
                width:100,
            },
            {
                title: '操作',
                width:100,
                fixed: 'right',
                render:(text,record,index)=>
                    <div>
                        {
                            (record.status=='0'||record.status=='2')?<Button type="link" className="goldLink" size="small" onClick={()=>this.addItem(2,record)}>编辑</Button>:null
                        }
                        {
                            record.status=='0'?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>删除</Button>:null
                        }
                        <Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>
                        {
                            // ishasBtn(this.props.location.state,'查看')?<Button type="link" className="goldLink" size="small" onClick={()=>this.lookDetail(record)}>查看</Button>:null
                        }
                        
                    </div>
            },
        ],
        loading:false,
        listData:[],
        total:0,
        pageNum:1,
        pageSize:10,
        searchFormValue:{
            searchName:'',
            warrantType:'',
            projectNo:'',
            status:'',
        },
        showToggle:1,
        rowData:'',
        tabKey:1,
        detailMsg:'',
        typeOption:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'抵押',
                value:'MORTGAGE',
            },
            {
                label:'质押',
                value:'PLEDGE',
            },
            {
                label:'保证',
                value:'WARRANT',
            }
        ],
        typeOptions:[
            {
                label:'抵押',
                value:'MORTGAGE',
            },
            {
                label:'质押',
                value:'PLEDGE',
            },
            {
                label:'保证',
                value:'WARRANT',
            }
        ],
        statusOption:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'草稿',
                value:'0',
            },
            {
                label:'审批中',
                value:'1',
            },
            {
                label:'生效',
                value:'2',
            },
            {
                label:'失败',
                value:'3',
            },
            {
                label:'结束',
                value:'4',
            },
            {
                label:'解除中',
                value:'6',
            },
        ],
        statusOptions:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'已过期',
                value:'4',
            },
        ],
        projectOption:[],
        projectOptions:[],
        titleStr:'新增',
        typeCode:'MORTGAGE',

    }
	UNSAFE_componentWillMount(){
        this.getList();
        this.getProjectList();
    }

    addItem = async (type,record) => {
        this.setState({
            rowData:record,
            typeCode:type==1?'MORTGAGE':record.type,
            showToggle:3,
            titleStr:type==1?'新增':'编辑',
        })
        if(type==1){//新增
            await this.submitFormRef.current.resetFields();
            //抵押


            //质押
            await this.$WarrantEdit.resetVal({// 保证
                curOption:[],
                curOptions:[],
                curOptionss:[],
                warranOption:[],
                fileList:[],
            })
        }if(type==2){//编辑
            if(record.type=='MORTGAGE'){//抵押
            
            }else if(record.type=='PLEDGE'){//质押
    
            }else if(record.type=='WARRANT'){//保证
                API.POST(`/${API.ApiPath}/v1/warrant/apply/detail`,{warrantNo:record.warrantNo}).then(async res=>{
                    if(res.code=='000000'){
                        let fileArr = res.data.contractFile?res.data.contractFile.split(','):[];
                        let fileNewArr = [];
                        if(res.data.contractFile){
                            (fileArr||[]).forEach(element=>{
                                fileNewArr.push({
                                    status:'done',
                                    name:filterQueryString(element),
                                    response:{
                                        code:'000000',
                                        data:{
                                            url:element,
                                        }
                                    }
                                })
                            })
                        }
                        this.$WarrantEdit.setState({
                            fileList:fileNewArr,
                        })
                        await this.$WarrantEdit.getCurOption(res.data.creditorCustomerName,1)//债权人
                        await this.$WarrantEdit.getCurOption(res.data.debtorCustomerName,2)//债务人
                        await this.$WarrantEdit.getCurOption(res.data.customerName,3)//保证人
                        await this.$WarrantEdit.curChange(res.data.customerNo)//保证人改变
                        await this.$WarrantEdit.getWarranType();//相关下拉
                        await this.submitFormRef.current.setFieldsValue({
                            projectNo:res.data.projectNo,
                            type:res.data.type,
                            creditorCustomerNo:res.data.creditorCustomerNo,
                            debtorCustomerNo:res.data.debtorCustomerNo,
                            customerNo:res.data.customerNo,
                            warrantMethod:res.data.warrantMethod,
                            contractNo:res.data.contractNo,
                            amount:res.data.amount,
                            startTime:moment(res.data.startTime),
                            endTime:moment(res.data.endTime),
                            contractFile:{fileList:fileNewArr},
                        });
                    }else{
                        message.error(res.msg);
                    }
                })
            }
        }
    }
    getProjectLists = value => {
		API.POST(`/${API.ApiPath}/v1/project/list`,{
            name:value,
			pageNum:1,
            pageSize:100,
            projectTabTag:0,
            enablePaging:false,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    projectOptions:res.data.list||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    projectOptions:[],
                })
			}
		})
    }
    getProjectList = () => {
		API.POST(`/${API.ApiPath}/v1/project/list`,{
			pageNum:1,
            pageSize:100,
            projectTabTag:0,
            enablePaging:false,
		}).then(res=>{
            if(res.code=='000000'){
                res.data.list.unshift({
                    name:'全部',
                    projectNo:'',
                })
                this.setState({
                    projectOption:res.data.list||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    projectOption:[],
                })
			}
		})
    }
	getList = ()=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/warrant/my/list`,{
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            searchName:this.state.searchFormValue.searchName,
            warrantType:this.state.searchFormValue.warrantType,
            status:this.state.searchFormValue.status,
            projectNo:this.state.searchFormValue.projectNo,
            listType:this.state.tabKey,
            enablePaging:true,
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
                message.error(res.msg);
                this.setState({
                    listData:[],
                    total:0,
                })
			}
		})
    }
    search = async () => {
        const values = await this.searchFormRef.current.getFieldsValue();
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
            warrantType:'',
            projectNo:'',
            status:'',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue:clearForm,
            pageNum:1,
        },()=>this.getList())
    }
    lookDetail = record =>{
        this.$Recordss.getList(record.processId);
		API.GET(`/${API.ApiPath}/v1/project/view`,{
			projectNo:record.projectNo,
		}).then(res=>{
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
            showToggle:2,
            rowData:record,
        })
    }
    cancelModal = () =>{
        this.setState({
            showToggle:1,
        })
    }
    tabCallBack = async (key) => {
        await this.searchFormRef.current.resetFields();
        this.setState({
            pageNum:1,
            total:0,
            listData:[],
            tabKey:key,
            pageNum:1,
        },()=>this.getList())
    }
    submitToProcess = async () => {//提交
        const values = await this.submitFormRef.current.validateFields();
        if(values.type=='MORTGAGE'){//抵押
                
        }else if(values.type=='PLEDGE'){//质押

        }else if(values.type=='WARRANT'){//保证
            this.saveEditWarrant(values,2);
        }
    }
    submitForm = async () => {
        const values = await this.submitFormRef.current.validateFields();
        console.log(values);
        if(this.state.titleStr.includes('新增')){//新增
            if(values.type=='MORTGAGE'){//抵押
                
            }else if(values.type=='PLEDGE'){//质押
    
            }else if(values.type=='WARRANT'){//保证
                this.saveAddWarrant(values);
            }
        }{//编辑
            if(values.type=='MORTGAGE'){//抵押
                
            }else if(values.type=='PLEDGE'){//质押
    
            }else if(values.type=='WARRANT'){//保证
                this.saveEditWarrant(values,1);
            }
        }
    }
    saveEditWarrant  = (values,type) => {//保证重签、编辑保存、提交
        let urlPath = type==1?`/${API.ApiPath}/v1//warrant/update`:`/${API.ApiPath}/v1//warrant/apply`
        let fileArr = [];
        if(values.contractFile){
            values.contractFile.fileList.forEach(element => {
                if(element.response.code=='000000'){
                    fileArr.push(element.response.data.url||'')
                }
            });
        }
        let submitData = {
            warrantNo:this.state.rowData.warrantNo,
            creditorCustomerNo:values.creditorCustomerNo,
            debtorCustomerNo:values.debtorCustomerNo,
            customerNo:values.customerNo,
            warrantMethod:values.warrantMethod,
            contractNo:values.contractNo,
            amount:values.amount,
            startTime:moment(values.startTime||'').format('YYYY-MM-DD'),
            endTime:moment(values.endTime||'').format('YYYY-MM-DD'),
            contractFile:fileArr.join(','),
        }
		API.POST(urlPath,submitData).then(res=>{
            if(res.code=='000000'){
                message.success(res.msg);
                this.getList();
                this.setState({
                    showToggle:1,
                })
			}else{
                message.error(res.msg);
                this.setState({
                    detailMsg:'',
                })
			}
		})
    }
    saveAddWarrant = values => {//保证新增保存
        let fileArr = [];
        if(values.contractFile){
            values.contractFile.fileList.forEach(element => {
                if(element.response.code=='000000'){
                    fileArr.push(element.response.data.url||'')
                }
            });
        }
        let submitData = {
            projectNo:values.projectNo,
            type:values.type,
            creditorCustomerNo:values.creditorCustomerNo,
            debtorCustomerNo:values.debtorCustomerNo,
            customerNo:values.customerNo,
            warrantMethod:values.warrantMethod,
            contractNo:values.contractNo,
            amount:values.amount,
            startTime:moment(values.startTime||'').format('YYYY-MM-DD'),
            endTime:moment(values.endTime||'').format('YYYY-MM-DD'),
            contractFile:fileArr.join(','),
        }
		API.POST(`/${API.ApiPath}/v1//warrant/add`,submitData).then(res=>{
            if(res.code=='000000'){
                message.success(res.msg);
                this.getList();
                this.setState({
                    showToggle:1,
                })
			}else{
                message.error(res.msg);
                this.setState({
                    detailMsg:'',
                })
			}
		})
    }
    typeChange = value => {
        this.setState({
            typeCode:value,
        },async ()=>{
            if(value=='MORTGAGE'){//抵押
            
            }else if(value=='PLEDGE'){//质押

            }else if(value=='WARRANT'){//保证相关下拉
                await this.$WarrantEdit.getWarranType();
            }
        })
    }
	render(){
		return (
			<div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Tabs defaultActiveKey="1" onChange={this.tabCallBack} className="common_tab_card">
                        <TabPane tab="生效中" key="1">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search}>
                                        <Col>
                                            <Form.Item name="searchName">
                                                <Input placeholder="请输入担保品编号/被担保人/担保人查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="warrantType" label="担保类型：">
                                                <Select>
                                                    {
                                                        (this.state.typeOption||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select> 
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="projectNo" label="项目名称：">
                                                <Select>
                                                    {
                                                        (this.state.projectOption||[]).map(item=><Option value={item.projectNo} key={item.projectNo}>{item.name}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="status" label="状态：">
                                                <Select>
                                                    {
                                                        (this.state.statusOption||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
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
                                        <Col style={{position:'absolute',right:'20px'}}>
                                            <Button onClick={()=>this.addItem(1)} className="goldBorderBtn">新增</Button>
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
                        </TabPane>
                        <TabPane tab="已过期" key="2">
                            <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search}>
                                        <Col>
                                            <Form.Item name="searchName">
                                                <Input placeholder="请输入担保品编号/被担保人/担保人查询"/>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="warrantType" label="担保类型：">
                                                <Select>
                                                    {
                                                        (this.state.typeOption||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select> 
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="projectNo" label="项目名称：">
                                                <Select>
                                                    {
                                                        (this.state.projectOption||[]).map(item=><Option value={item.projectNo} key={item.projectNo}>{item.name}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col>
                                            <Form.Item name="status" label="状态：">
                                                <Select>
                                                    {
                                                        (this.state.statusOptions||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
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
                        </TabPane>
                    </Tabs>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==2?'':'none'}`}}>
                    <p className="fullScreenTitle">查看</p>
                    <ProjectDetail rowData={this.state.detailMsg}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancelModal}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <Records onRef={ref => this.$Recordss=ref}/>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">{this.state.titleStr}担保品</p>                   
                    <Form ref={this.submitFormRef} name="submitForm" onFinish={this.submitForm} className="common_formStyle accountForm" 
                    initialValues={
                        {
                            'name':[{
                                rangeValue:'',
                            }]
                        }}>
                        <Row>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="项目名称：" name="projectNo" rules={[{ required: true, message: '不能为空' }]}>
                                    <Select showSearch filterOption={false} onSearch={value=>this.getProjectLists(value)} disabled={this.state.titleStr.includes('编辑')?true:false}>
                                        {
                                            (this.state.projectOptions||[]).map(item=><Option value={item.projectNo} key={item.projectNo}>{item.name}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="担保类型：" name="type" rules={[{ required: true, message: '不能为空' }]}>
                                    <Select onChange={this.typeChange} disabled={this.state.titleStr.includes('编辑')?true:false}>
                                        {
                                            (this.state.typeOptions||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            {/* 抵押 */}
                            {
                                this.state.typeCode=='MORTGAGE'?<MortgageEdit/>:null
                            }
                            {/* 质押 */}
                            {
                                this.state.typeCode=='PLEDGE'?<PledgeEdit/>:null
                            }
                            {/* 保证 */}
                            {
                                this.state.typeCode=='WARRANT'?<WarrantEdit setFormVal={this.submitFormRef} onRef={(ref)=> {this.$WarrantEdit=ref}}/>:null
                            }
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>取 消</Button>
                        <Button className="defaultBtn" onClick={this.submitForm}>保 存</Button>
                        <Button className="goldBtn" onClick={this.submitToProcess}>提 交</Button>
                    </div>
                </div>
			</div>
		)
    }
}
export default withRouter(WarrantList)
