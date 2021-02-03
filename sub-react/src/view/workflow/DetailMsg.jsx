import React, {Component} from 'react'
import { Modal, message, Button } from 'antd';
import * as API from '@api/index'
import DetailContent from '@view/workflow/DetailContent.jsx'
import '@assets/css/public.scss';
export default class DetailMsg extends Component{
    formRef = React.createRef()
    state={
        visible:false,
        detailInfo:'',
        listStatus:'',
        rowData:'',
        title:'查看'
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    openDialog = (row,status) => {
        this.setState({
            visible:true,
            listStatus:status,
            rowData:row,
        });
        this.getModelInfo(row);
    }
    getModelInfo = (row) => {
        API.GET(`/${API.ApiPath}/v1/approval/model/info`,{modelId:row.id}).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    detailInfo:res.data
                })
			}else{
				message.error(res.msg)
			}
		})
    }
    submitStartStop = (type) =>{
        let operateUser = JSON.parse(window.localStorage.getItem('user')).id
		API.GET(`/${API.ApiPath}/v1/approval/model/submit/verify`,{
            modelId:this.state.rowData.id,
            operationUserId:operateUser,
            enable:type,
        }).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    visible: false,
                })
                message.success('操作成功')
                this.props.getOuterList();
			}else{
				message.error(res.msg)
			}
		})
    }
	formSubmits = () => {
        if(this.state.listStatus==0){//启用
            this.submitStartStop(true)
            this.setState({
                title: '启用',
            })
        }else if(this.state.listStatus==1){//禁用
            this.submitStartStop(false)
            this.setState({
                title: '禁用',
            })
        }else if(this.state.listStatus==2){//查看
            this.setState({
                title: '查看',
                  visible: false,
            });
        }
    }
    closeDialogs = () => {
        this.setState({
            visible: false,
      });
    }
    render(){
        return(
            <div>
                <Modal className="moDalF4bg" title={this.state.title} visible={this.state.visible} onOk={this.formSubmits} onCancel={this.closeDialogs} style={{minWidth:'960px'}}
                    footer={[
                        <Button className="defaultBtn" onClick={this.closeDialogs}>取消</Button>,
                        <Button className="goldBtn" onClick={this.formSubmits}>确定</Button>,
                    ]}>
                    <DetailContent detailInfo={this.state.detailInfo}/>
                </Modal>
            </div>
        )
    }
}