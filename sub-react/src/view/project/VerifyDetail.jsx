import React, {Component} from 'react'
import '@assets/css/public.scss'

import ProjectLgsWtdk from '@view/project/ProjectLgsWtdk.jsx'
import ProjectLgsKzz from '@view/project/ProjectLgsKzz.jsx'
import ProjectLgsKjz from '@view/project/ProjectLgsKjz.jsx'

import ProjectGqFss from '@view/project/ProjectGqFss.jsx'
import ProjectGqEjdt from '@view/project/ProjectGqEjdt.jsx'

import ProjectZqEjtz from '@view/project/ProjectZqEjtz.jsx'

import ProjectjjZqtz from '@view/project/ProjectjjZqtz.jsx'
export default class VerifyDetail extends Component {
    render(){
        const detailMsg = this.props.detailMsg || {};
        const parWorkflowData = this.props.parWorkflowData || {};
        const countMsg = this.props.countMsg || {};
        return(
            <div>
                {
                    // 委托贷款、明股实债
                    detailMsg.typeDetail=='LSG_DEBT'?<ProjectLgsWtdk details={detailMsg} listType="verifyType" workflowData={parWorkflowData} countMsg={countMsg}/>:null
                }
                {
                    // 可交债
                    detailMsg.typeDetail=='LSG_EB'?<ProjectLgsKjz details={detailMsg} listType="verifyType" workflowData={parWorkflowData} countMsg={countMsg}/>:null
                }
                {
                    // 可转债
                    detailMsg.typeDetail=='LSG_CB'?<ProjectLgsKzz details={detailMsg} listType="verifyType" workflowData={parWorkflowData} countMsg={countMsg}/>:null
                }
                {
                    // 非上市股权直投
                    detailMsg.typeDetail=='GQ_DIRECT'?<ProjectGqFss details={detailMsg} listType="verifyType" workflowData={parWorkflowData} countMsg={countMsg}/>:null
                }
                {
                    // 二级市场定增
                    detailMsg.typeDetail=='GQ_STOCK_INCREASE'?<ProjectGqEjdt details={detailMsg} listType="verifyType" workflowData={parWorkflowData} countMsg={countMsg}/>:null
                }
                {
                    // 二级市场股票交易
                    detailMsg.typeDetail=='ZQ_STOCK_TRANS'?<ProjectZqEjtz details={detailMsg} listType="verifyType" workflowData={parWorkflowData} countMsg={countMsg}/>:null
                }
                {
                    // 证券投资基金
                    detailMsg.typeDetail=='JJ_FUND'?<ProjectjjZqtz details={detailMsg} listType="verifyType" workflowData={parWorkflowData} countMsg={countMsg}/>:null
                }
            </div>
        )
    }
}