/* 单户债权管理-转让-转让债权信息 */
import React, {Component} from 'react';
import {MinusCircleOutlined, PlusCircleOutlined} from "@ant-design/icons";
import '@/assets/css/public.scss';
import {filterThousands} from '@public/';
import ObligatoryRightChoose from "@/components/obligatory/trans/obligatoryRightChoose";

class ObligorsForm extends Component {
    state = {
        obligorList: []
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        let obligorList = record.obligorList || [];
        this.setState({obligorList: obligorList});
    };
    getFormValue = () => {
        return this.state.obligorList.map(item => {
            return item.obligorNo;
        });
    };
    initObligorList = () => {
        let obligorList = [];
        if (this.state.obligorList && this.state.obligorList.length > 0) {
            obligorList = this.state.obligorList.map((item, i) => {
                return <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{item.obligorName}</td>
                    <td>{item.assetsName}</td>
                    <td>{item.judicialStatus}</td>
                    <td>{filterThousands(item.totalRealPrincipalInterest)}</td>
                    <td>{filterThousands(item.principal)}</td>
                    <td>{filterThousands(item.interest)}</td>
                    <td>{filterThousands(item.remainPrincipal)}</td>
                    <td>{filterThousands(item.remainPrincipalInterest)}</td>
                    <td>{filterThousands(item.latestValuation)}</td>
                    {
                        this.props.showType !== 'detail' &&
                        <td style={{textAlign: 'center'}}><span>
                        <MinusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                             onClick={() => this.delSelectedRow(i, 'obligorList')}/></span></td>
                    }
                </tr>;
            });
        } else {
            obligorList.push(
                <tr key={1}>
                    <td colSpan={this.props.showType !== 'detail' ? 11 : 10} style={{textAlign: 'center'}}>暂无数据</td>
                </tr>
            );
        }
        return obligorList;
    };
    delSelectedRow = (i, type) => {
        let items = this.state[`${type}`];
        if (items.length > 0) {
            items.splice(i, 1);
            this.setState({[`${type}`]: items});
        }
    };
    addTableRow = () => {
        this.$ObligatoryRightChoose && this.$ObligatoryRightChoose.init(this.state.obligorList);
    };
    callback = (obligorList) => {
        this.setState({obligorList: obligorList}, () => {
            this.initObligorList();
        });
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>转让债权信息</p>
                <table className="commonTableLine">
                    <tbody>
                    <tr className="titleLine">
                        <td>序号</td>
                        <td>债务人名称</td>
                        <td>所属资产包</td>
                        <td>司法状态</td>
                        <td>本息合计（元）</td>
                        <td>债权本金（元）</td>
                        <td>债权利息（元）</td>
                        <td>剩余本金（元）</td>
                        <td>剩余本息合计（元）</td>
                        <td>最新估值（元）</td>
                        {
                            this.props.showType !== 'detail' &&
                            <td style={{textAlign: 'center'}}>
                                <PlusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                    onClick={() => this.addTableRow()}/></td>
                        }
                    </tr>
                    {this.initObligorList()}
                    </tbody>
                </table>
                <ObligatoryRightChoose onRef={ref => this.$ObligatoryRightChoose = ref}
                                       callback={obligorList => this.callback(obligorList)}/>
            </div>
        );
    }
}

export default ObligorsForm;
