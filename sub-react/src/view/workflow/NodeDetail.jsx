import React, {Component} from 'react'
import { Modal, Button, Card } from 'antd';
import '@assets/css/public.scss'
export default class NodeDetail extends Component{
    formRef = React.createRef()
    state={
        visible:false,
        row:'',
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    openDialog = (row) => {
        this.setState({
            row:row,
            visible:true,
        });
    }
	closeDialogs = () => {
		this.setState({
		  	visible: false,
        });
    }
    codeToStr = code => {
        let arr = code.split(',') || [];
        let newArr = [];
        arr.forEach(element=>{
            switch(element){
                case 'PASS':
                    newArr.push('通过')
                    return
                case 'NOT_PASS':
                    newArr.push('不通过')
                    return
                case 'GO_BACK':
                    newArr.push('退回')
                    return
                case 'ONE_VETO':
                    newArr.push('一票否决')
                    return
                case 'DELAY':
                    newArr.push('续议')
                    return
            }
        })
        return newArr.join(',')
    }
    render(){
        let rowData = this.state.row;
        const fileterStr = code =>{
            if(code==''||code==undefined)return
            switch(code){
                case 'CHECKBOX':
                    return '多选框'
                case 'FILE':
                    return '附件上传'
                case 'SELECT':
                    return '下拉框'
                case 'TXT':
                    return '文本'
            }
        }
        let nodePerson = (
            (rowData.wfModelExecuteList || []).map(item=>(
                <Card key={item.id} style={{marginTop:'20px'}}>
                    <table className="commonTable" key={item.id}>
                        <tbody>
                            <tr>
                                <td>企业名称</td>
                                <td>{item.userCompanyName}</td>
                                <td>执行角色</td>
                                <td>{`${item.userRoleName?item.userRoleName:''}${item.userName?`(${item.userName})`:''}`}</td>
                            </tr>
                            <tr>
                                <td>操作权限</td>
                                <td>{this.codeToStr(item.wfModelExecutePermissionArray||'')}</td>
                                <td>业务编码</td>
                                <td>{item.businessCode}</td>
                            </tr>
                            {
                                (item.wfModelExecuteInfoList || []).map(items=>(
                                    <tr key={items.id}>
                                        <td>附属资料名称</td>
                                        <td>{items.dataName}</td>
                                        <td>附属资料类型</td>
                                        <td>{fileterStr(items.dataType)}</td>
                                    </tr>
                                ))
                            }
                        </tbody>
                    </table>
                </Card>
            ))
        )
        return(
            <div>
                <Modal title="查看节点信息" visible={this.state.visible} okType="primary" okText="确 认" onOk={this.closeDialogs} onCancel={this.closeDialogs} cancelText="关 闭" style={{minWidth:'960px'}}
                footer={[
                    <Button className="defaultBtn" onClick={this.closeDialogs}>取消</Button>,
                    <Button className="goldBtn" onClick={this.closeDialogs}>确定</Button>,
                ]}>
                    <Card>
                        <table className="commonTable">
                            <tbody>
                                <tr>
                                    <td>节点名称</td>
                                    <td>{rowData.name}</td>
                                    <td>节点类型</td>
                                    <td>{rowData.executeTypeStr}</td>
                                </tr>
                                <tr>
                                    <td>业务编码</td>
                                    <td colSpan={3}>{rowData.businessCode}</td>
                                </tr>
                            </tbody>
                        </table>
                    </Card>
                    {nodePerson}
                </Modal>                
            </div>
        )
    }
}