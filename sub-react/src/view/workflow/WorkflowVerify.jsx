import React, {Component} from 'react'
import { Modal, message, Form, Input, Radio, Button } from 'antd';
import * as API from '@api/index'
import DetailContent from '@view/workflow/DetailContent.jsx'
import '@assets/css/public.scss';
const { TextArea } = Input;
export default class DetailMsg extends Component{
    formRef = React.createRef()
    state={
        visible:false,
        detailInfo:'',
        listStatus:'',
        rowData:'',
        title:'启用审核'
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    openDialog = async (row,status) => {
        await this.formRef.current.resetFields();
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
    verifyStartStop = values =>{
        let operateUser = JSON.parse(window.localStorage.getItem('user')).id
		API.POST(`/${API.ApiPath}/v1/approval/model/verify`,{
            modelId:this.state.rowData.id,
            operationUserId:operateUser,
            pass:values.pass,
            remark:values.remark,
        }).then(res=>{
            if(res.code=='000000'){
                this.setState({
                    visible: false,
                })
                this.props.getOuterList(1);
				message.success('操作成功')
			}else{
				message.error(res.msg)
			}
		})
    }
	formSubmits = async() => {
        try{
            const values = await this.formRef.current.validateFields();
            if(this.state.listStatus==0){//启用审核
                this.verifyStartStop(values)
                this.setState({
                    title: '启用审核',
                })
            }else if(this.state.listStatus==1){//禁用审核
                this.verifyStartStop(values)
                this.setState({
                    title: '禁用审核',
                })
            }
        }catch(errorInfo){
            console.log(errorInfo);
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
                <Modal className="moDalF4bg" title={this.state.title} forceRender visible={this.state.visible} onOk={this.formSubmits} onCancel={this.closeDialogs} style={{minWidth:'960px'}}
                    footer={[
                        <Button className="defaultBtn" onClick={this.closeDialogs}>取消</Button>,
                        <Button className="goldBtn" onClick={this.formSubmits}>确定</Button>,
                    ]}>
                    <DetailContent detailInfo={this.state.detailInfo}/>
                    <Form ref={this.formRef} name="basic" onFinish={this.formSubmits} style={{marginTop:'20px'}} initialValues={{ pass:true }}>
                        <Form.Item label="审核意见：" name="pass" rules={[{ required: true, message: '审核意见不能为空' }]}>
                            <Radio.Group>
                                <Radio value={true}>通过</Radio>
                                <Radio value={false}>不通过</Radio>
                            </Radio.Group>
                        </Form.Item>
                        <Form.Item label="审批说明：" name="remark" rules={[{ required: true, message: '审批说明不能为空' }]}>
                            <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入审批说明" style={{width:'100%'}} maxLength={500} showCount/>
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        )
    }
}