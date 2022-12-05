/* 单户债权管理-债权列表-自营处置申请-单户清收/销账-基本信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';

class DisposalDetailBasic extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }
    formatOperationType = (operationType) => {
        switch (operationType) {
            case 'REPAY_CONFIRM':
                return '回款确认';
            case 'SINGLE_LIQUIDATE':
                return '单户清收';
            case 'WRITE_OFF':
                return '销账';
            default:
                return '';
        }
    };

    render() {
        let obligorApplyWrapper = this.props.obligorApplyWrapper || {};

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>基础信息</p>
                <table className="commonTable">
                    <tbody>
                    <tr>
                        <td>所属项目</td>
                        <td>{obligorApplyWrapper.projectName}</td>
                        <td>处置方式</td>
                        <td>{this.formatOperationType(obligorApplyWrapper.operationType)}</td>
                    </tr>
                    <tr>
                        <td>债务人编号</td>
                        <td>{obligorApplyWrapper.obligorNo}</td>
                        <td>债务人名称</td>
                        <td>{obligorApplyWrapper.obligorName}</td>
                    </tr>
                    <tr>
                        <td>法定代表人</td>
                        <td>{obligorApplyWrapper.legalName}</td>
                        <td>法定代表人联系方式</td>
                        <td>{obligorApplyWrapper.legalPhone}</td>
                    </tr>
                    <tr>
                        <td>实际控制人</td>
                        <td>{obligorApplyWrapper.actualName}</td>
                        <td>实际控制人联系方式</td>
                        <td>{obligorApplyWrapper.actualPhone}</td>
                    </tr>
                    <tr>
                        <td>注册地址</td>
                        <td>{obligorApplyWrapper.companyAddress}</td>
                        <td>实际经营地址</td>
                        <td>{obligorApplyWrapper.companyRealAddress}</td>
                    </tr>
                    </tbody>
                </table>
            </div>
        );
    }
}

export default DisposalDetailBasic;
