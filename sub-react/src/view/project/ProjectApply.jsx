import React, {Component} from 'react'
import {Row, Col, Table, message, Spin, Button, Form, Input, Pagination, Card, Select, Popconfirm, DatePicker, Upload } from 'antd';
import moment from 'moment';
import { UploadOutlined,PlusOutlined, InfoCircleFilled } from '@ant-design/icons';
import ProjectDetail from '@view/project/ProjectDetail.jsx'
import Records from '@/components/workFlow/Records.jsx'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import { tableStyleFun } from '@public/'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { TextArea } = Input;
const { Option } = Select;
class ProjectApply extends Component {
    submitformRef = React.createRef()
    searchFormRef = React.createRef()
    finishFormRef = React.createRef()
    repayFormRef = React.createRef()
    state = {
        list: [
            {
                title: '项目编号',
                dataIndex: 'projectNo',
                key: 'projectNo',
                width:150,
            },
            {
                title: '项目名称',
                dataIndex: 'name',
                key: 'name',
                width:150,
            },
            {
                title: '类型',
                dataIndex: 'type',
                key: 'type',
                width:150,
            },
            {
                title: '融资金额/投资金额（元）',
                dataIndex: 'amount',
                key: 'amount',
                width:180,
            },
            {
                title: '融资期限/投资周期',
                dataIndex: 'termUnit',
                key: 'termUnit',
                width:180,
                render:(text,record,index)=><>{
                    `${record.termNum||''}${record.termUnit||''}`
                }</>
            },
            {
                title: '发起人',
                dataIndex: 'applyOperatorName',
                key: 'applyOperatorName',
                width:100,
            },
            {
                title: '添加时间',
                dataIndex: 'createTime',
                key: 'createTime',
                width:100,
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
                render:(text,record,index)=>
                    <div>
                        <Button type="link" className="goldLink" size="small" onClick={record=>this.addItem(2,record)}>编辑</Button>
                        <Button type="link" className="goldLink" size="small">发起合同</Button>
                        <Button type="link" className="goldLink" size="small">发起用款</Button>
                        <Button type="link" className="goldLink" size="small" onClick={record=>this.repay(record)}>还款</Button>
                        <Button type="link" className="goldLink" size="small" onClick={record=>this.finish(record)}>结束</Button>
                        <Button type="link" className="goldLink" size="small" onClick={record=>this.lookDetail(record)}>查看</Button>
                        {record.status=='新增'?
                            <Popconfirm
                                title="请确认是否删除该项目！"
                                onConfirm={record=>this.deleteProject(record)}
                                okText="确 定"
                                cancelText="取 消"
                            >
                            {ishasBtn(this.props.location.state,'删除')?
                            <Button type="link" className="goldLink" size="small">删除</Button>:null}
                            </Popconfirm>
                            :null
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
            type:'',
            name:'',
            status:'',
        },
        showToggle:1,
        rowData:'',
        dialogTitle:'项目申请',
        typeOptions:[
            {
                label:'权益类-可转债',
                value:'EQUITY_KZZ',
            },
            {
                label:'权益类-可交债',
                value:'EQUITY_KJZ',
            },
            {
                label:'权益类-股票',
                value:'EQUITY_GP',
            },
            {
                label:'债项类-房产类',
                value:'DEBT_HOUSE',
            },
            {
                label:'债项类-非房产类',
                value:'DEBT_NOT_HOUSE',
            }
        ],
        typeOption:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'权益类-可转债',
                value:'EQUITY_KZZ',
            },
            {
                label:'权益类-可交债',
                value:'EQUITY_KJZ',
            },
            {
                label:'权益类-股票',
                value:'EQUITY_GP',
            },
            {
                label:'债项类-房产类',
                value:'DEBT_HOUSE',
            },
            {
                label:'债项类-非房产类',
                value:'DEBT_NOT_HOUSE',
            }
        ],
        statusOption:[
            {
                label:'全部',
                value:'',
            },
            {
                label:'草稿',
                value:0,
            },
            {
                label:'审批中',
                value:1,
            },
            {
                label:'通过',
                value:2,
            },
            {
                label:'不通过',
                value:3,
            }
        ],
        financeOption:[
            {
                label:'委托贷款',
                value:'ENTRUSTED_LOAN',
            },
            {
                label:'明股实债',
                value:'STOCK_DEBT',
            },
        ],
        repayOption:[
            {
                label:'按季付息，到期还本',
                value:'AJFX_DQHB',
            },
            {
                label:'按月付息，到期还本',
                value:'AYFX_DQHB',
            },
            {
                label:'等额本金',
                value:'DEBJ',
            },
            {
                label:'等额本息',
                value:'DEBX',
            },
            {
                label:'一次性还本付息',
                value:'YCX',
            },
        ],
        curOption:[],
        typeShow:true,
        dueDiligenceFileList:[],
        materialFileList:[],
        yyzzFileList:[],
        frsfzFileList:[],
        skrsfzFileList:[],
        isEqual:false,
        curTypeShow:'COMPANY',
    }
	UNSAFE_componentWillMount(){
        this.getList();
    }
    formmatterData = values => {
        let dueDiligenceReport=[];
        let projectMaterialReport=[];
        let frsfz=[];
        let skrsfz=[];
        let yyzz=[];
        console.log(values);
        if(values.dueDiligenceReport&&values.dueDiligenceReport.fileList){
            for(let i=0; i<values.dueDiligenceReport.fileList.length; i++){
                if(values.dueDiligenceReport.fileList[i].response.data.url){
                    dueDiligenceReport.push(values.dueDiligenceReport.fileList[i].response.data.url)
                }
            }
        }
        if(values.projectMaterialReport&&values.projectMaterialReport.fileList){
            for(let i=0; i<values.projectMaterialReport.fileList.length; i++){
                if(values.projectMaterialReport.fileList[i].response.data.url){
                    projectMaterialReport.push(values.projectMaterialReport.fileList[i].response.data.url)
                }
            }
        }
        if(values.yyzz&&values.yyzz.fileList){
            for(let i=0; i<values.yyzz.fileList.length; i++){
                if(values.yyzz.fileList[i].response.data.url){
                    yyzz.push(values.yyzz.fileList[i].response.data.url)
                }
            }
        }
        if(values.frsfz&&values.frsfz.fileList){
            for(let i=0; i<values.frsfz.fileList.length; i++){
                if(values.frsfz.fileList[i].response.data.url){
                    frsfz.push(values.frsfz.fileList[i].response.data.url)
                }
            }
        }
        if(values.skrsfz&&values.skrsfz.fileList){
            for(let i=0; i<values.skrsfz.fileList.length; i++){
                if(values.skrsfz.fileList[i].response.data.url){
                    skrsfz.push(values.skrsfz.fileList[i].response.data.url)
                }
            }
        }
        return {
            id:this.state.rowData.id||'',
            projectNo:this.state.rowData.projectNo||'',
            name:values.name,
            type:values.type,
            amount:values.amount,
            termNum:values.termNum,
            termUnit:'YUAN',
            processRemark:values.processRemark,
            dueDiligenceReport:dueDiligenceReport.join(','),
            projectMaterialReport:projectMaterialReport.join(','),
            projectRemark:values.projectRemark,
            specialRemark:values.specialRemark,
            debtDetail:{
                id:this.state.rowData.id,
                projectApplyId:values.projectApplyId,
                projectNo:values.projectNo,
                customerNo:values.customerNo,
                financingType:values.financingType,
                repaymentMethod:values.repaymentMethod,
                yearRate:values.yearRate,
                financingPurpose:values.financingPurpose,
                managementYearRate:values.managementYearRate,
                managementAmount:values.managementAmount,
                managementAmountUnit:'YUAN_MONTH',
                repaymentSource:values.repaymentSource,
                riskControlMethod:values.riskControlMethod,
                licence:yyzz.concat(frsfz,skrsfz).join(','),
            },
        }
    }
    saveForm = async () => {
        const values = await this.submitformRef.current.validateFields();
		API.POST(`/${API.ApiPath}/v1/project/save`,this.formmatterData(values)).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    showToggle:1,
                })
                this.getList();
                message.success(res.msg);
			}else{
                message.error(res.msg);
			}
		})

    }
    submitForm = async () => {
        const values = await this.submitformRef.current.validateFields();
        console.log(values);        
        let submitData = this.formmatterData(values);
                // 退回
                submitData.executeParamsForm = {
                    processId:'',
                    executeId:'',
                    userId:'',
                    operationType:'',
                    params:'',
                }
                submitData.executeInfoParams = {
                    id:'',
                    dataName:'',
                }
                submitData.remark = '';
                submitData.goBackTaskId = '';
		API.POST(`/${API.ApiPath}/v1/project/submit`,submitData).then(res=>{
            if(res.code=='000000'){
                // 退回情况需单独处理
                this.setState({
                    showToggle:1,
                })
                this.getList();
                message.success(res.msg);
			}else{
                message.error(res.msg);
			}
		})

    }
    typeChange = async value => {
        const values = await this.submitformRef.current.getFieldsValue('submitform');
        await this.submitformRef.current.resetFields();
        this.submitformRef.current.setFieldsValue({
            name:values.name,
            type:values.type,
        })
        let typeIsShow;
        if(value=='DEBT_HOUSE'||value=='DEBT_NOT_HOUSE'){//债项
            typeIsShow=true;
        }else if(value=='EQUITY_KZZ'||value=='EQUITY_KJZ'||value=='EQUITY_GP'){//权益
            typeIsShow=false;
        }
        this.setState({
            typeShow:typeIsShow,
            dueDiligenceFileList:[],
            materialFileList:[],
            yyzzFileList:[],
            frsfzFileList:[],
            skrsfzFileList:[],
            isEqual:false,
            curTypeShow:'COMPANY',
            curOption:[],
        })
    }
    curChange = async (value,option) => {
        API.GET(`/${API.ApiPath}/v1/customer/view`,{customerNo:value}).then(async res=>{
            if(res.code=='000000'){
                if(option.type=="COMPANY"){//企业
                    await this.submitformRef.current.setFieldsValue({
                        // 法人是否实控人
                        legalActualConsistent:res.data.legalActualConsistent,
                        // 客户证件号
                        certNumber:res.data.certNumber,
                        // 法人
                        legalName:res.data.legalName,
                        legalIdNo:res.data.legalIdNo,
                        // 实控人
                        actualName:res.data.actualName,
                        actualIdNo:res.data.actualIdNo,
                    })
                    let isEquals;
                    if(res.data.legalActualConsistent==1){//法人、实控人一致
                        isEquals = true;
                    }else{
                        isEquals = false;
                    }
                    this.setState({
                        isEqual:isEquals,
                        curTypeShow:option.type,
                    })
                }else if(option.type=='PERSON'){//个人
                    await this.submitformRef.current.setFieldsValue({
                        // 客户证件号
                        certNumber:res.data.certNumber,
                        // 法人
                        legalName:'',
                        legalIdNo:'',
                        // 实控人
                        actualName:'',
                        actualIdNo:'',
                    })
                    this.setState({
                        isEqual:false,
                        curTypeShow:option.type,
                    })
                }
			}else{
                message.error(res.msg);
			}
		})
    }
    getCurOption = async value => {//融资方模糊搜索
		API.POST(`/${API.ApiPath}/v1/customer/list`,{
            searchName:value,
            type:'',
            pageSize:10,
			pageNum:1,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    curOption:res.data.listSearchDTOList||[],
                })
			}else{
                this.setState({
                    curOption:[],
                })
                message.error(res.msg);
			}
		})
    }
    repay = record => {
        this.setState({
            rowData:record,
            showToggle:5,
        })
    }
    submitRepay = async () => {//还款
        const values = await this.finishFormRef.current.validateFields();
		API.POST(`/${API.ApiPath}/v1/project/repayment/submit`,{
			id:this.state.rowData.id,
			projectNo:this.state.rowData.projectNo,
			projectApplyId:values.projectApplyId,
			payTime:values.payTime,
			principal:values.principal,
			interest:values.interest,
			managementAmount:values.managementAmount,
			penaltyAmount:values.penaltyAmount,
			processRemark:values.processRemark,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    showToggle:1,
                })
                this.getList();
                message.success(res.msg);
			}else{
                message.error(res.msg);
			}
		})
    }
    finish = record => {
        this.setState({
            rowData:record,
            showToggle:4,
        })
    }
    submitFinish = async () => {//结束
        const values = await this.finishFormRef.current.validateFields();
		API.POST(`/${API.ApiPath}/v1/project/over/submit`,{
			id:this.state.rowData.id,
			projectNo:this.state.rowData.projectNo,
			overTime:values.overTime,
			processRemark:values.processRemark,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    showToggle:1,
                })
                this.getList();
                message.success(res.msg);
			}else{
                message.error(res.msg);
			}
		})
    }
    deleteProject = record => {//删除
		API.POST(`/${API.ApiPath}/v1/project/delete`,{
			projectId:record.id,
		}).then(res=>{
            if(res.code=='000000'){
                this.getList();
                message.success(res.msg);
			}else{
                message.error(res.msg);
			}
		})
    }
    addItem = async (type,record) => {
        await this.submitformRef.current.resetFields();
        this.setState({
            dialogTitle:type==1?'项目申请':'编辑项目',
            rowData:record || {},
            showToggle:3,
            dueDiligenceFileList:[],
            materialFileList:[],
            yyzzFileList:[],
            frsfzFileList:[],
            skrsfzFileList:[],
            isEqual:false,
            curTypeShow:'COMPANY',
            curOption:[],
            typeShow:true,
        })
    }
	getList = ()=>{
        this.setState({
            loading:true,
        })
		API.POST(`/${API.ApiPath}/v1/project/apply/list`,{
			pageNum:this.state.pageNum || 1,
            pageSize:this.state.pageSize,
            name:this.state.searchFormValue.name,
            type:this.state.searchFormValue.type,
            status:this.state.searchFormValue.status,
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
        const values = await this.searchFormRef.current.getFieldsValue('searchform');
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
            name:'',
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
	render(){
        const dueDiligenceChange = info => {
            if(info.file.status!='uploading'){
                if(info.file.response.code=='000000'){
                    this.setState({
                        dueDiligenceFileList:info.fileList,
                    })
                }else{
                    info.fileList.pop();
                    this.setState({
                        dueDiligenceFileList:info.fileList,
                    })
                }
            }
        }
        const materialChange = info => {
            if(info.file.status!='uploading'){
                if(info.file.response.code=='000000'){
                    this.setState({
                        materialFileList:info.fileList,
                    })
                }else{
                    info.fileList.pop();
                    this.setState({
                        materialFileList:info.fileList,
                    })
                }
            }
        }
        const yyzzChange = info => {
            if(info.file.status!='uploading'){
                if(info.file.response.code=='000000'){
                    this.setState({
                        yyzzFileList:info.fileList,
                    })
                }else{
                    info.fileList.pop();
                    this.setState({
                        yyzzFileList:info.fileList,
                    })
                }
            }
        }
        const frsfzChange = info => {
            if(info.file.status!='uploading'){
                if(info.file.response.code=='000000'){
                    this.setState({
                        frsfzFileList:info.fileList,
                    })
                }else{
                    info.fileList.pop();
                    this.setState({
                        frsfzFileList:info.fileList,
                    })
                }
            }
        }
        const skrsfzChange = info => {
            if(info.file.status!='uploading'){
                if(info.file.response.code=='000000'){
                    this.setState({
                        skrsfzFileList:info.fileList,
                    })
                }else{
                    info.fileList.pop();
                    this.setState({
                        skrsfzFileList:info.fileList,
                    })
                }
            }
        }

        const handlePreview = async file => {
            let src = file.url;
            if (!src) {
              src = await new Promise(resolve => {
                const reader = new FileReader();
                reader.readAsDataURL(file.originFileObj);
                reader.onload = () => resolve(reader.result);
              });
            }
            const image = new Image();
            image.src = src;
            const imgWindow = window.open(src);
            imgWindow.document.write(image.outerHTML);
          };
		return (
			<div>
                <div style={{display:`${this.state.showToggle==1?'':'none'}`}}>
                    <Card bordered={false} hoverable={false} style={{marginBottom:'20px'}} className="common_cardStyle noHover">
                        <Row>
                            <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search}>
                                <Col>
                                    <Form.Item name="name">
                                        <Input placeholder="请输入项目名称查询"/>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Form.Item name="type" label="类型">
                                        <Select>
                                            {
                                                (this.state.typeOption || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                            }
                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Form.Item name="status" label="状态">
                                        <Select>
                                            {
                                                (this.state.statusOption || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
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
                                <Col>
                                    <Button className="goldBorderBtn" onClick={() =>this.addItem(1)}>新 增</Button>
                                </Col>
                                <Col>
                                    <Button className="goldBorderBtn" style={{marginLeft:'10px'}}>导 出</Button>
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
                    <p className="fullScreenTitle">查看</p>
                    <ProjectDetail rowData={this.state.rowData} type={1}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancelModal}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <Records onRef={ref => this.$Recordss=ref}/>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==3?'':'none'}`}}>
                    <p className="fullScreenTitle">{this.state.dialogTitle}</p>
                    <Form ref={this.submitformRef} name="submitform" onFinish={this.submitForm} className="common_formStyle accountForm">
                        <Row>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="项目名称：" name="name" rules={[{ required: true, message: '项目名称不能为空' }]}>
                                    <Input placeholder="请输入"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="业务类型：" name="type" rules={[{ required: true, message: '业务类型不能为空' }]}>
                                    <Select onChange={this.typeChange}>
                                        {
                                            (this.state.typeOptions || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}></Col>
                        </Row>
                        {
                            this.state.typeShow?
                                <>
                                    <Row>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="融资方名称：" name="customerNo" rules={[{ required: true, message: '融资方名称不能为空' }]}>
                                                <Select showSearch filterOption={false} onSearch={value=>this.getCurOption(value)} onChange={(value,option)=>this.curChange(value,option)}>
                                                    {
                                                        (this.state.curOption||[]).map(item=><Option value={item.customerNo} key={item.customerNo} type={item.type}>{item.name}</Option>)
                                                    }
                                                </Select>                               
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="融资方证件号：" name="certNumber" rules={[{ required: true, message: '融资方证件号不能为空' }]}>
                                                <Input disabled/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}></Col>
                                        {
                                            this.state.curTypeShow=='COMPANY'?
                                            <>
                                                <Col xl={{span:8}} lg={{span:12}}>
                                                    <Form.Item label="法人名称：" name="legalName" rules={[{ required: true, message: '法人名称不能为空' }]}>
                                                        <Input disabled/>
                                                    </Form.Item>
                                                </Col>
                                                <Col xl={{span:8}} lg={{span:12}}>
                                                    <Form.Item label="法人证件号：" name="legalIdNo" rules={[{ required: true, message: '法人证件号不能为空' }]}>
                                                        <Input disabled/>
                                                    </Form.Item>
                                                </Col>
                                                <Col xl={{span:8}} lg={{span:12}}>
                                                    <Form.Item label="法人是否实控人：" name="legalActualConsistent" rules={[{ required: true, message: '不能为空' }]}>
                                                        <Input disabled/>
                                                    </Form.Item>
                                                </Col>
                                                {
                                                    this.state.isEqual?null:
                                                    <>
                                                        <Col xl={{span:8}} lg={{span:12}}>
                                                            <Form.Item label="实控人名称：" name="actualName">
                                                            <Input disabled/>
                                                            </Form.Item>
                                                        </Col>
                                                        <Col xl={{span:8}} lg={{span:12}}>
                                                            <Form.Item label="实控人证件号：" name="actualIdNo">
                                                                <Input disabled/>
                                                            </Form.Item>
                                                        </Col>
                                                    </>
                                                }
                                            </>:null
                                        }
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="融资金额：" name="amount" rules={[{ required: true, message: '融资金额不能为空' }]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="融资期限：" name="termNum" rules={[{ required: true, message: '融资期限不能为空' }]}>
                                                <Input placeholder="请输入" suffix="月"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="融资方式：" name="financingType" rules={[{ required: true, message: '融资方式不能为空' }]}>
                                                <Select>
                                                    {
                                                        (this.state.financeOption || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>                                
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="还款方式：" name="repaymentMethod" rules={[{ required: true, message: '还款方式不能为空' }]}>
                                                <Select>
                                                    {
                                                        (this.state.repayOption || []).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>  
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="年化收益率：" name="yearRate" rules={[{ required: true, message: '年化收益率不能为空' }]}>
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="融资用途：" name="financingPurpose" rules={[{ required: true, message: '融资用途不能为空' }]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="管理费率：" name="managementYearRate" rules={[{ required: true, message: '管理费率不能为空' }]}>
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span:8}} lg={{span:12}}>
                                            <Form.Item label="管理费用" name="managementAmount" rules={[{ required: true, message: '管理费用不能为空' }]}>
                                                <Input placeholder="请输入" suffix="元/月"/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="还款来源：" name="repaymentSource" rules={[{ required: true, message: '还款来源不能为空' }]} className="textareaForm">
                                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={500} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="风控措施：" name="riskControlMethod" rules={[{ required: true, message: '风控措施不能为空' }]} className="textareaForm">
                                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="特殊事项：" name="specialRemark" className="textareaForm">
                                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="申请说明：" name="processRemark" rules={[{ required: true, message: '申请说明不能为空' }]} className="textareaForm">
                                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="营业执照：" name="yyzz" rules={[{ required: true, message: '营业执照不能为空' }]}>
                                                <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.yyzzFileList} onChange={yyzzChange} onPreview={handlePreview} multiple listType="picture-card">
                                                    {this.state.yyzzFileList.length >= 1 ? null : <PlusOutlined/>}
                                                </Upload>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="法人身份证：" name="frsfz" rules={[{ required: true, message: '法人身份证不能为空' }]}>
                                                <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.frsfzFileList} onChange={frsfzChange} onPreview={handlePreview} multiple listType="picture-card">
                                                    {this.state.frsfzFileList.length >= 1 ? null : <PlusOutlined/>}
                                                </Upload>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="实控人身份证：" name="skrsfz" rules={[{ required: true, message: '实控人身份证不能为空' }]}>
                                                <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.skrsfzFileList} onChange={skrsfzChange} onPreview={handlePreview} multiple listType="picture-card">
                                                    {this.state.skrsfzFileList.length >= 1 ? null : <PlusOutlined/>}
                                                </Upload>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="尽调报告：" name="dueDiligenceReport" rules={[{ required: true, message: '尽调报告不能为空' }]}>
                                                <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.dueDiligenceFileList} onChange={dueDiligenceChange} onPreview={handlePreview} multiple listType="picture-card">
                                                    {this.state.dueDiligenceFileList.length >= 3 ? null : <PlusOutlined/>}
                                                </Upload>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="项目材料：" name="projectMaterialReport">
                                                <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.materialFileList} onChange={materialChange} onPreview={handlePreview} multiple listType="picture-card">
                                                    {this.state.materialFileList.length >= 10 ? null : <PlusOutlined/>}
                                                </Upload>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </>
                            :<>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="投资标的：" name="projectRemark" rules={[{ required: true, message: '投资标的不能为空' }]} className="textareaForm">
                                            <TextArea placeholder="请输入"/>
                                        </Form.Item>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span={12}>
                                        <Form.Item label="投资金额：" name="amount" rules={[{ required: true, message: '投资金额不能为空' }]}>
                                            <Input placeholder="请输入" suffix="元"/>
                                        </Form.Item>
                                    </Col>
                                    <Col span={12}>
                                        <Form.Item label="投资周期：" name="termNum" rules={[{ required: true, message: '投资周期不能为空' }]}>
                                            <Input placeholder="请输入" suffix="月"/>
                                        </Form.Item>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span={12}>
                                        <Form.Item label="尽调报告：" name="dueDiligenceReport" rules={[{ required: true, message: '尽调报告不能为空' }]}>
                                            <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.dueDiligenceFileList} onChange={dueDiligenceChange} multiple>
                                                <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                                            </Upload>
                                        </Form.Item>
                                    </Col>
                                    <Col span={12}>
                                        <Form.Item label="项目材料：" name="projectMaterialReport" rules={[{ required: true, message: '项目材料不能为空' }]}>
                                            <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.materialFileList} onChange={materialChange} multiple>
                                                <Button className="defaultBtn" style={{height:'30px',lineHeight:'20px'}}><UploadOutlined/>上传文件</Button>
                                            </Upload>
                                        </Form.Item>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="特殊事项：" name="specialRemark" className="textareaForm">
                                            <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={200} showCount/>
                                        </Form.Item>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="申请说明：" name="processRemark" rules={[{ required: true, message: '申请说明不能为空' }]} className="textareaForm">
                                            <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入" maxLength={200} showCount/>
                                        </Form.Item>
                                    </Col>
                                </Row>
                            </>
                        }
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>取 消</Button>
                        <Button className="defaultBtn" onClick={this.saveForm}>保 存</Button>
                        <Button className="goldBtn" onClick={this.submitForm}>提 交</Button>
                    </div>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==4?'':'none'}`}}>
                    <p className="fullScreenTitle">登记结束</p>
                    <Form ref={this.finishFormRef} name="finishForm" onFinish={this.submitFinish} className="common_formStyle accountForm">
                        <Row>
                            <Col span={12}>
                                <Form.Item label="项目名称："></Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item label="结束日期：" name="overTime" rules={[{ required: true, message: '不能为空' }]} >
                                    <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                                </Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="结束原因：" name="applyRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入结束原因" maxLength={200} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>关 闭</Button>
                        <Button className="goldBtn" onClick={this.submitFinish}>提 交</Button>
                    </div>
                </div>
                <div className="fullScreenModal" style={{display:`${this.state.showToggle==5?'':'none'}`}}>
                    <p className="fullScreenTitle">还款登记</p>
                    <Form ref={this.repayFormRef} name="repayForm" onFinish={this.submitRepay} className="common_formStyle accountForm">
                        <Row>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="项目名称："></Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="还款日期：" name="payTime" rules={[{ required: true, message: '不能为空' }]} >
                                    <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="还款本金：" name="principal" rules={[{ required: true, message: '不能为空' }]} >
                                    <Input placeholder="请输入" suffix="元"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="还款利息：" name="interest" rules={[{ required: true, message: '不能为空' }]} >
                                    <Input placeholder="请输入" suffix="元"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="管理费：" name="managementAmount" rules={[{ required: true, message: '不能为空' }]} >
                                    <Input placeholder="请输入" suffix="元"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span:8}} lg={{span:12}}>
                                <Form.Item label="罚息：" name="penaltyAmount" rules={[{ required: true, message: '不能为空' }]} >
                                    <Input placeholder="请输入" suffix="元"/>
                                </Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="还款总额："></Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="申请说明：" name="processRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                    <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入申请说明" maxLength={200} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>关 闭</Button>
                        <Button className="goldBtn" onClick={this.submitRepay}>提 交</Button>
                    </div>
                </div>
			</div>
		)
    }
}
export default withRouter(ProjectApply)
