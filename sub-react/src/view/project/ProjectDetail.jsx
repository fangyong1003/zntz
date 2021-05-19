import React, {Component} from 'react'
import { Tabs, Image, Space, Modal, Collapse, Button, message } from 'antd';
import Records from '@/components/workFlow/Records.jsx'
import WarrentDetail from '@view/warrant/WarrentDetail.jsx'
import MortgageDetail from '@view/warrant/MortgageDetail.jsx'
import PledgeDetail from '@view/warrant/PledgeDetail.jsx'
import ReliveDetail from '@view/warrant/ReliveDetail.jsx'
import * as API from '@api/index'
import { dateTime, filterQueryString } from '@public/'
import '@assets/css/public.scss'
import '@assets/css/projectDetail.scss'
const { TabPane } = Tabs;
const { Panel } = Collapse;
export default class ProjectDetail extends Component {
    state = {
        tabsVal:'0',
        visibles:false,
        visible:false,
        warrantList:[],
        warrentVisible:false,
        warrantDetailMsg:'',
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    resetTabKey = () => {
        this.setState({
            tabsVal:'0',
        })
    }
    lookWarrentDetail = record =>{
		API.POST(`/${API.ApiPath}/v1/warrant/detail`,{warrantNo:record.warrantNo}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    warrantDetailMsg:res.data,
                })
			}else{
                message.error(res.msg);
                this.setState({
                    warrantDetailMsg:'',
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
    looRecord = (e,item) => {
        e.stopPropagation();
        if(item){
            this.$RecordDetail.getList(item.processId);
        }
        this.setState({
            visibles:true
        })
    }
    closeRecords = () => {
        this.setState({
            visibles:false
        })
    }
    formatterType = str =>{
        switch(str){
            case 'EQUITY_KZZ':
                return '权益类-可转债'
            case 'EQUITY_KJZ':
                return '权益类-可交债'
            case 'EQUITY_GP':
                return '权益类-股票'
            case 'DEBT_HOUSE':
                return '债项类-房产类'
            case 'DEBT_NOT_HOUSE':
                return '债项类-非房产类'
            default:
                return ''
        }
    }
    tabCallBack = val => {
        this.props.parentFun(val);
        this.setState({
            tabsVal:val
        })
    }
    isEmpty = val => {
        if(val==''||val==undefined||val==null)return false
        if(Object.prototype.toString.call(val).includes('Object')){
            if(JSON.stringify(val) == "{}"){
                return false
            }else{
                return true
            }
        }else if(Object.prototype.toString.call(val).includes('Array')){
            if(val.length<=0){
                return false
            }else{
                return true
            }
        }
    }
    projectChange = value => {
        if(value==''||value==undefined||value==null)return
		API.POST(`/${API.ApiPath}/v1/warrant/list`,{
            name:'',
            warrantType:'',
            status:'1',
            listType:'1',
			pageNum:1,
            pageSize:100,
            enablePaging:false,
            projectNo:value,
		}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    warrantList:res.data.list||[],
                })
			}else{
                message.error(res.msg);
                this.setState({
                    warrantList:[],
                })
			}
		})

    }
    lookWarrant = value => {
        this.projectChange(value);
        this.setState({
            visible:true
        })
    }
    closeWarrantModal = () => {
        this.setState({
            visible:false
        })
    }
    checkActualLegal = detailMsg => {
        if(detailMsg.projectDebtDetailApply){
            if(detailMsg.projectDebtDetailApply.legalCustomer&&detailMsg.projectDebtDetailApply.actualCustomer){
                if(detailMsg.projectDebtDetailApply.legalCustomer.customerNo==detailMsg.projectDebtDetailApply.actualCustomer.customerNo){
                    return true
                }else{
                    return false
                }
            }
        }
    }
    render(){
        const detailMsg = this.props.detailMsg || {};
        if(detailMsg.projectDebtDetailApply==undefined){
            detailMsg.projectDebtDetailApply = detailMsg.projectDebtDetail || {};
        }
        const repayMsg = this.props.repayMsg || [];
        const financeMsg = this.props.financeMsg || [];
        const contractMsg = this.props.contractMsg || [];
        const overMsg = this.props.overMsg || [];
        const HeaderLoan = props => {
            return (
                <table className="commonTable" style={{marginTop:0}}>
                    <tbody>
                        <tr className="tabTitle">
                            <td>标题</td>
                            <td>{props.content.title}</td>
                            <td>用款总金额（元）</td>
                            <td>{props.content.totalAmount}</td>
                            <td>用款日期</td>
                            <td>{dateTime(props.content.paymentTime)}</td>
                            <td>审批记录</td>
                            <td>
                                <span onClick={e=>this.looRecord(e,props.content)} className="goldLink">查看</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            )
        }
        const HeaderContract = props => {
            return (  
                <table className="commonTable" style={{marginTop:0}}>
                    <tbody>
                        <tr className="tabTitle">
                            <td>标题</td>
                            <td>{props.content.title}</td>
                            <td>金额（元）</td>
                            <td>{props.content.amount}</td>
                            <td>合同期限</td>
                            <td>{props.content.termNum}{props.content.termUnitName}</td>
                            <td>审批记录</td>
                            <td>
                                <span onClick={e=>this.looRecord(e,props.content)} className="goldLink">查看</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            )
        }
        return(
            <div className="projectDetail">
                <Tabs defaultActiveKey="0" onChange={this.tabCallBack} className="common_tab_card" activeKey={this.state.tabsVal}>
                    <TabPane tab="项目信息" key="0">
                        {
                            detailMsg.type=='DEBT_HOUSE'||detailMsg.type=='DEBT_NOT_HOUSE'?
                            // 房产类
                            <div>
                                <table className="commonTable" style={{marginTop:'20px'}}>
                                    <tbody>
                                        <tr>
                                            <td>融资方名称</td>
                                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.customerName:null}</td>
                                            <td>融资方证件号</td>
                                            <td>{detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.customer?detailMsg.projectDebtDetailApply.customer.certNumber:null}</td>
                                        </tr>
                                        {
                                            detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.legalCustomer?
                                            <>
                                                <tr>
                                                    <td>法人名称</td>
                                                    <td>{detailMsg.projectDebtDetailApply?(detailMsg.projectDebtDetailApply.legalCustomer?detailMsg.projectDebtDetailApply.legalCustomer.name:null):null}</td>
                                                    <td>法人证件号</td>
                                                    <td>{detailMsg.projectDebtDetailApply?(detailMsg.projectDebtDetailApply.legalCustomer?detailMsg.projectDebtDetailApply.legalCustomer.certNumber:null):null}</td>
                                                </tr>
                                                <tr>
                                                    <td>法人是否实控人</td>
                                                    <td colSpan="3">{this.checkActualLegal(detailMsg)?'是':'否'}</td>
                                                </tr>
                                                {
                                                    this.checkActualLegal(detailMsg)?null:
                                                    <tr>
                                                        <td>实控人名称</td>
                                                        <td>{detailMsg.projectDebtDetailApply?(detailMsg.projectDebtDetailApply.actualCustomer?detailMsg.projectDebtDetailApply.actualCustomer.name:null):null}</td>
                                                        <td>实控人证件号</td>
                                                        <td>{detailMsg.projectDebtDetailApply?(detailMsg.projectDebtDetailApply.actualCustomer?detailMsg.projectDebtDetailApply.actualCustomer.certNumber:null):null}</td>
                                                    </tr>
                                                }
                                            </>:null
                                        }
                                        <tr>
                                            <td>融资金额</td>
                                            <td>{detailMsg.amount}元</td>
                                            <td>融资期限</td>
                                            <td>{detailMsg.termNum}{detailMsg.termUnit=='MONTH'?'月':null}</td>
                                        </tr>
                                        <tr>
                                            <td>融资方式</td>
                                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.financingTypeStr:null}</td>
                                            <td>还款方式</td>
                                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.repaymentMethodStr:null}</td>
                                        </tr>
                                        <tr>
                                            <td>年化收益率</td>
                                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.yearRate:null}%</td>
                                            <td>管理费率</td>
                                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.managementYearRate:null}%</td>
                                        </tr>
                                        <tr>
                                            <td>管理费用</td>
                                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.managementAmount:null}元/月</td>
                                            <td>融资用途</td>
                                            <td>{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.financingPurpose:null}</td>
                                        </tr>
                                        <tr>
                                            <td>还款来源</td>
                                            <td colSpan="3">{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.repaymentSource:null}</td>
                                        </tr>
                                        <tr>
                                            <td>风控措施</td>
                                            <td colSpan="3">{detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.riskControlMethod:null}</td>
                                        </tr>
                                        <tr>
                                            {
                                                detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.legalCustomer?<>
                                                <td>营业执照</td>
                                                <td>
                                                    <Space>
                                                        {
                                                            (detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.customer.certPath:'')?
                                                            (detailMsg.projectDebtDetailApply.customer.certPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                                        }
                                                    </Space>
                                                </td>
                                                <td>法人身份证</td>
                                                <td>
                                                    <Space>
                                                        {   ((detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.legalCustomer)?detailMsg.projectDebtDetailApply.legalCustomer.certPath:'')?
                                                            (detailMsg.projectDebtDetailApply.legalCustomer.certPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                                        }
                                                    </Space>
                                                </td>
                                                </>:<>
                                                <td>营业执照</td>
                                                <td colSpan="3">
                                                    <Space>
                                                        {
                                                            (detailMsg.projectDebtDetailApply?detailMsg.projectDebtDetailApply.customer.certPath:'')?
                                                            (detailMsg.projectDebtDetailApply.customer.certPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                                        }
                                                    </Space>
                                                </td>
                                                </>
                                            }
                                        </tr>
                                        <tr>
                                            {
                                                
                                                detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.legalCustomer&&!this.checkActualLegal(detailMsg)?<>
                                                    <td>实控人身份证</td>
                                                    <td>
                                                        <Space>
                                                            {
                                                            ((detailMsg.projectDebtDetailApply&&detailMsg.projectDebtDetailApply.actualCustomer)?detailMsg.projectDebtDetailApply.actualCustomer.certPath:'')?
                                                                (detailMsg.projectDebtDetailApply.actualCustomer.certPath.split(',')||[]).map(element=><Image width={142} height={80} key={element} src={element}/>):null
                                                            }
                                                        </Space>
                                                    </td>
                                                    <td>尽调报告</td>
                                                    <td>
                                                        <Space>
                                                            {
                                                                detailMsg.dueDiligenceReport?
                                                                (detailMsg.dueDiligenceReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">尽调报告</a>):null
                                                            }
                                                        </Space>
                                                    </td>
                                                </>:<>
                                                    <td>尽调报告</td>
                                                    <td colSpan="3">
                                                        <Space>
                                                            {
                                                                detailMsg.dueDiligenceReport?
                                                                (detailMsg.dueDiligenceReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
                                                            }
                                                        </Space>
                                                    </td>
                                                </>
                                            }
                                        </tr>
                                        <tr>
                                            <td>项目材料</td>
                                            <td colSpan="3">
                                                <Space>
                                                    {
                                                        detailMsg.projectMaterialReport?
                                                        (detailMsg.projectMaterialReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
                                                    }
                                                </Space>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>特殊事项</td>
                                            <td colSpan="3">{detailMsg.specialRemark}</td>
                                        </tr>
                                        <tr>
                                            <td>申请说明</td>
                                            <td colSpan="3">{detailMsg.processRemark}</td>
                                        </tr>
                                        {
                                            detailMsg.approvalGroupReport?
                                            <tr>
                                                <td>项目审批表（签字版）：</td>
                                                <td colSpan="3">
                                                    {
                                                        
                                                        (detailMsg.approvalGroupReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>)
                                                    }
                                                </td>
                                            </tr>:null
                                        }
                                    </tbody>
                                </table>
                            </div>
                            :
                            // 权益类
                            <table className="commonTable" style={{marginTop:'20px'}}>
                                <tbody>
                                    <tr>
                                        <td>项目名称</td>
                                        <td>{detailMsg.name}</td>
                                        <td>业务类型</td>
                                        <td>{this.formatterType(detailMsg.type)}</td>
                                    </tr>
                                    <tr>
                                        <td>投资标的</td>
                                        <td>{detailMsg.projectRemark}</td>
                                        <td>投资金额</td>
                                        <td>{detailMsg.amount}元</td>
                                    </tr>
                                    <tr>
                                        <td>投资周期</td>
                                        <td>{detailMsg.termNum}{detailMsg.termUnit=='MONTH'?'月':null}</td>
                                        <td>尽调报告</td>
                                        <td>
                                            {
                                                detailMsg.dueDiligenceReport?
                                                (detailMsg.dueDiligenceReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null

                                            }
                                        </td>
                                    </tr>
                                    <tr>
                                        <td>项目资料</td>
                                        <td colSpan="3">
                                            {
                                                detailMsg.projectMaterialReport?
                                                (detailMsg.projectMaterialReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
                                            }
                                        </td>
                                    </tr>
                                    <tr>
                                        <td>特殊事项</td>
                                        <td colSpan="3">{detailMsg.specialRemark}</td>
                                    </tr>
                                    <tr>
                                        <td>申请说明</td>
                                        <td colSpan="3">{detailMsg.processRemark}</td>
                                    </tr>
                                    {
                                        detailMsg.approvalGroupReport?
                                        <tr>
                                            <td>项目审批表（签字版）：</td>
                                            <td colSpan="3">
                                                {
                                                    
                                                    (detailMsg.approvalGroupReport.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>)
                                                }
                                            </td>
                                        </tr>:null
                                    }
                                </tbody>
                            </table>
                        }
                    </TabPane>
                    {
                        this.isEmpty(contractMsg)?
                        <TabPane tab="合同信息" key="1">
                            <Collapse defaultActiveKey={['0']} ghost style={{marginTop:'20px'}}>
                                {
                                    (contractMsg || []).map(element=>
                                        <Panel header={<HeaderContract content={element}/>} showArrow={false}>
                                            <table className="commonTable">
                                                <tbody>
                                                    <tr className="noBorder">
                                                        <td>发起人</td>
                                                        <td>{element.applyOperatorName}</td>
                                                        <td>发起部门</td>
                                                        <td>{element.applyOperatorDeptName}</td>
                                                        <td>发起单位</td>
                                                        <td>{element.applyOperatorCompanyName}</td>
                                                        <td>关联信息</td>
                                                        <td>{element.relatedTypeName}</td>
                                                    </tr>
                                                    <tr>
                                                        <td>项目名称</td>
                                                        <td>{element.relatedInfoName}</td>
                                                        <td>项目范围</td>
                                                        <td>{element.rangeName}</td>
                                                        <td>合同类型</td>
                                                        <td>{element.typeName}</td>
                                                        <td>我方单位</td>
                                                        <td>{element.weCustomer}</td>
                                                    </tr>
                                                    <tr>
                                                        <td>对方单位</td>
                                                        <td>{element.otherCustomer}</td>
                                                        <td>合同预签订日期</td>
                                                        <td>{dateTime(element.signTime)}</td>
                                                        <td>合同附件</td>
                                                        <td>
                                                            {
                                                                element.contractFile?
                                                                (element.contractFile.split(',')||[]).map(element=><a className="goldLink" key={element} href={element} target="blank">{filterQueryString(element)}</a>):null
                                                            }
                                                        </td>
                                                        <td></td>
                                                        <td></td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </Panel>
                                    )
                                }
                            </Collapse>
                        </TabPane>:null
                    }
                    {
                        this.isEmpty(financeMsg)?
                        <TabPane tab="用款信息" key="2">
                            <Collapse defaultActiveKey={['0']} ghost style={{marginTop:'20px'}}>
                                {
                                    (financeMsg || []).map(element=>
                                        <Panel header={<HeaderLoan content={element}/>} showArrow={false}>
                                            <table className="commonTable">
                                                <tbody>
                                                    <tr className="noBorder">
                                                        <td>发起人</td>
                                                        <td>{element.applyOperatorName}</td>
                                                        <td>发起部门</td>
                                                        <td>{element.applyOperatorDeptName}</td>
                                                        <td>关联信息</td>
                                                        <td>{element.relatedType=='PROJECT'?element.relatedInfoName:'无关联信息'}</td>
                                                        <td>项目名称</td>
                                                        <td>{element.relatedInfoName}</td>
                                                    </tr>
                                                    <tr>
                                                        <td>担保品编号</td>
                                                        <td>
                                                            {
                                                                element.relatedType=='PROJECT'?<a className="goldLink" onClick={()=>this.lookWarrant(element.relatedInfoNo)}>查看</a>:null
                                                            }
                                                        </td>
                                                        <td>用款类别</td>
                                                        <td>{element.typeStr}</td>
                                                        <td>申请说明</td>
                                                        <td>{element.applyRemark}</td>
                                                        <td></td>
                                                        <td></td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                            <table className="longTable" style={{marginTop:0}}>
                                                <tbody>
                                                    <tr className="tabTitle noBorder">
                                                        <td colSpan={5} style={{fontSize:'16px'}}>收款账户信息</td>
                                                    </tr>
                                                    <tr>
                                                        <td style={{minWidth:'200px'}}>用款单位名称</td>
                                                        <td style={{minWidth:'200px'}}>收款单位名称</td>
                                                        <td style={{minWidth:'150px'}}>开户银行</td>
                                                        <td style={{minWidth:'150px'}}>账号</td>
                                                        <td style={{minWidth:'150px'}}>用款金额（元）</td>
                                                    </tr>
                                                    {
                                                        (element.detailList || []).map(item=>
                                                        <tr>
                                                            <td>{item.expendCustomerName}</td>
                                                            <td>{item.incomeCustomerName}</td>
                                                            <td>{item.incomeBankName}</td>
                                                            <td>{item.incomeAccountNo}</td>
                                                            <td>{item.amount}</td>
                                                        </tr>)
                                                    }
                                                </tbody>
                                            </table>
                                        </Panel>
                                    )
                                }
                            </Collapse>
                        </TabPane>:null
                    }
                    {
                        this.isEmpty(repayMsg)?
                        <TabPane tab="还款信息" key="3">
                            <table className="longTable" style={{marginTop:'20px'}}>
                                    <tbody>
                                        <tr style={{color:'#5B5B5B!important',fontSize:'16px!important',fontWeight:'500!important'}}>
                                            <td>还款日期</td>
                                            <td>还款总额（元）</td>
                                            <td>还款金额（元）</td>
                                            <td>还款利息（元）</td>
                                            <td>管理费（元）</td>
                                            <td>罚息（元）</td>
                                            <td>申请说明</td>
                                            <td>审批记录</td>
                                        </tr>
                                        {
                                            (repayMsg || []).map(item=>
                                            <tr key={item.id}>
                                                <td>{item.payTime}</td>
                                                <td>{Number(item.principal||0)+Number(item.interest||0)+Number(item.penaltyAmount||0)}元</td>
                                                <td>{item.principal}</td>
                                                <td>{item.interest}</td>
                                                <td>{item.managementAmount}</td>
                                                <td>{item.penaltyAmount}</td>
                                                <td>{item.processRemark}</td>
                                                <td>
                                                    <Button type="link" className="goldLink" onClick={e=>this.looRecord(e,item)}>查看</Button>
                                                </td>
                                            </tr>
                                            )
                                        }
                                    </tbody>
                                </table>
                        </TabPane>:null
                    }
                    {
                        this.isEmpty(overMsg)?
                        <TabPane tab="其他" key="5">
                            <table className="commonTable" style={{marginTop:'20px'}}>
                                <tbody>
                                    <tr>
                                        <td>项目名称</td>
                                        <td>{detailMsg.name}</td>
                                        <td>结束日期</td>
                                        <td>{overMsg.overTime}</td>
                                    </tr>
                                    <tr>
                                        <td>结束原因</td>
                                        <td colSpan="3">{overMsg.processRemark}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </TabPane>:null
                    }
                </Tabs>
                <Modal title="审批记录" forceRender visible={this.state.visibles} style={{minWidth:'960px'}} onCancel={this.closeRecords}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeRecords}>关 闭</Button>,
                    ]}>
                    <Records onRef={ref => this.$RecordDetail=ref}/>
                </Modal>
                <Modal title="查看担保品" forceRender visible={this.state.visible} style={{minWidth:'960px'}} onCancel={this.closeWarrantModal}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeWarrantModal}>关 闭</Button>,
                    ]}>
                    {
                        (this.state.warrantList||[]).map(element=><p key={element.warrantNo}><a className="goldLink" onClick={()=>this.lookWarrentDetail({warrantNo:element.warrantNo})} key={element.warrantNo}>{element.warrantNo}</a></p>)
                    }
                </Modal>
                <Modal title="担保品详情" forceRender visible={this.state.warrentVisible} style={{minWidth:'960px'}} onCancel={this.closeWarrant}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeWarrant}>关 闭</Button>,
                    ]}>
                    {/* 抵押 */}
                    {
                        this.state.warrantDetailMsg.type=='MORTGAGE'?<MortgageDetail detailMsg={this.state.warrantDetailMsg}/>:null
                    }
                    {/* 质押 */}
                    {
                        this.state.warrantDetailMsg.type=='PLEDGE'?<PledgeDetail detailMsg={this.state.warrantDetailMsg}/>:null
                    }
                    {/* 保证 */}
                    {
                        this.state.warrantDetailMsg.type=='WARRANT'?<WarrentDetail detailMsg={this.state.warrantDetailMsg}/>:null
                    }
                    {/* 解除查看 */}
                    {
                        this.state.warrantDetailMsg.relieveDetail?<ReliveDetail detailMsg={this.state.warrantDetailMsg}/>:null
                    }
                </Modal>
            </div>
        )
    }
}