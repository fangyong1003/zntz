import React, {Component} from 'react'
import {Row, Col,Card,Table, message, Spin, Button, Popconfirm, Modal, Form, Input,Tooltip,Checkbox } from 'antd';
import * as API from '../../api/index'
import { withRouter } from 'react-router-dom'
import {ishasBtn} from '@/utils/verifyBtn.jsx'
import './dept.scss'
import '@assets/css/public.scss'
import '@assets/css/crmapply.scss'
import { dateTime,tableStyleFun } from '@public/'
const { TextArea } = Input;
const layout = {
  labelCol: {
    span: 7,
  },
  wrapperCol: {
    span: 12,
  },
};
class Role extends Component {
	formRef = React.createRef();
	state={
		visibles:false,
		list: [
      {
        title: '序号',
        dataIndex: 'id',
				width:80,
        key: 'id',
      },
      {
        title: '公司名称',
        dataIndex: 'companyName',
        key: 'companyName',
      },
      {
        title: '角色名称',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: '角色描述',
        dataIndex: 'remark',
        key: 'remark',
        render:value=> <div  className="ellipsis"><Tooltip placement="topLeft" title={value}>{value}</Tooltip></div>,
      },
			{
				title: '更新时间',
				dataIndex: 'updateTime',
				key: 'updateTime',
				render:value=>dateTime(value),
			},
      {
        title: '状态',
        dataIndex: 'statusStr',
        key: 'statusStr',
      },
      {
        title: '操作',
        key: 'action',
				width:200,
				fixed: 'right',
				render: (text, record) => {
					return (
						<>
              {
                ishasBtn(this.props.location.state,'编辑')?<a className="goldLink" onClick={()=>this.addItem(2,record)}>编辑</a>:''
              }					
								{ishasBtn(this.props.location.state,'授权')?<a className="goldLink" onClick={()=>this.auth(record)}>授权</a>:''}
								{record.status=='0'&&record.canAllow!=0?
									<Popconfirm
										title="请确认是否禁用该角色！"
										onConfirm={() => this.sets(false,record.id)}
										okText="确 定"
										cancelText="取 消"
										>
										{ishasBtn(this.props.location.state,'禁用')? <a className="goldLink">禁用</a>:''}
									</Popconfirm>
									:
									<Popconfirm
											title="请确认是否启用该角色！"
											onConfirm={() => this.sets(true,record.id)}
											okText="确 定"
											cancelText="取 消"
											>
										{ishasBtn(this.props.location.state,'启用')? <a className="goldLink">启用</a>:''}
										</Popconfirm>
								}
								{record.showDel?
								<Popconfirm
									 title="请确认是否删除该该角色！"
									 onConfirm={() => this.deleteRole(record.id)}
									 okText="确 定"
									 cancelText="取 消"
								 >
										 {ishasBtn(this.props.location.state,'删除')&&record.statusStr!='启用'? <a className="goldLink">删除</a>:null}
								 </Popconfirm>
								 :null
							}
						</>
					)
				},
      },
    ],
		title:'新增',
		loading:false,
		confirmLoading:false,
		visible:false,
		authVisible:false,
   		data:[],
		allMenu:[],
		resData:[],//选中菜单
		menuIds:[],//上次选中菜单
		page:1,
		pageSize:10,
		total:1,
		roleId:'',
		roleCode:'',
		searchName:''
	}
	componentWillMount(){
		this.getList();
		this.getAll();//获取所有菜单
    console.log(this);
	}
  deleteRole = id => {
    API.GET('/common/sys/v1/role/del',{roleId:id}).then((res)=>{
      if(res.code === '000000'){
        message.success(res.msg);
        this.getList();
      }else{
        message.error(res.msg);
      }
    })
  }
	sets =(status,id) =>{
		API.GET('/common/sys/v1/role/status/update',{roleId:id,enable:status}).then((res)=>{
			if(res.code === '000000'){
				this.getList();
			}else{
				message.error(res.msg);
			}
		})
	}

	auth =(record) =>{
		this.setState({
			authVisible: true,
      		roleCode:record.code
		});
		this.getAlready(record.code);
    	this.getAlready1(record.code);
	}

	getAll =() =>{
		API.GET('/common/sys/v1/menu/allList').then((res)=>{
			if(res.code === '000000'){
				for(let i in res.data){
					res.data[i].name   = res.data[i].remark;
          			res.data[i].flag   = false;
				}
				this.setState({
					allMenu: res.data,
				});
			}else{
				message.error(res.msg);
			}
		})
	}

	getAlready =(keys) =>{
		//已选中菜单
		API.GET('/common/sys/v1/menu/perms',{roleCode:keys}).then((res)=>{
			if(res.code === '000000'){
          let pp =res.data;
						this.setState({
							resData: pp,
							// menuIds:pp,
						});
            	this.pourIncheck(this.state.allMenu,pp);
						}else{
							message.error(res.msg);
						}
					})
	  }
    getAlready1 =(keys) =>{
  		//已选中菜单
  		API.GET('/common/sys/v1/menu/perms',{roleCode:keys}).then((res)=>{
  			if(res.code === '000000'){
  						this.setState({
  							menuIds:res.data,
  						});
  						}else{
  							message.error(res.msg);
  						}
  					})
  	  }
	pourIncheck =(obj,checked)=>{
		for(let i in obj){
			if(checked.includes(obj[i].perms)){
				obj[i].ischeck =true;
			}else{
				obj[i].ischeck =false;
			}
			if(obj[i].menuChilds.length>0){
				this.pourIncheck(obj[i].menuChilds,checked);
			}
		}
	}

	addItem = (type,record) => {
		if(type===1){
			this.setState({
				visible: true,
				title:'新增',
			});
			this.formRef.current.resetFields();
		}else if(type===2){
			this.setState({
				visible: true,
				title:'编辑',
		  });
        this.formRef.current.resetFields();
        this.formRef.current.setFieldsValue({
						id:record.id,
				    name:record.name,
				    // code:record.code,
				    remark:record.remark
          });
		}
	}

	getList = () => {
		this.setState({
			loading:true,
		})
		API.POST('/common/sys/v1/role/list',{pageNum:this.state.page,pageSize:this.state.pageSize,searchName:this.state.searchName}).then((res)=>{
			this.setState({
				loading:false,
			})
			if(res.code === '000000'){
				this.setState({
					data:res.data.list||[],
					total:res.data.total
				})
			}else{
				message.error(res.msg);
			}
		})
	}

  setVals =(e)=>{
    this.setState({
        searchName:e.target.value
    })
  }

  pageChange =  (pagination) =>{
    this.setState({
      page:pagination
    })
    setTimeout(()=>{
          	this.getList();
        },0);

  }
	handleCancel =()=>{
		this.setState({
			visible:false,
      confirmLoading:false
		})
	}
	handleCancels =()=>{
		this.setState({
			authVisible:false,
      confirmLoading:false
		})
	}
	onFinish = async(values) => {
		 const fieldsValue = await this.formRef.current.validateFields();
     this.setState({
           confirmLoading:true
     });
     if(this.state.title=="新增"){
       API.POST('/common/sys/v1/role/save',fieldsValue).then((res)=>{
        if(res.code === '000000'){
          this.setState({
            visible:false,
            confirmLoading:false
          })
          message.success('操作成功！');
          this.getList();
        }else{
          message.error(res.msg);
          this.setState({
                confirmLoading:false
          });
        }
      })
     }else{
       API.POST('/common/sys/v1/role/edit',fieldsValue).then((res)=>{
        if(res.code === '000000'){
          this.setState({
            visible:false,
            confirmLoading:false
          })
          message.success('操作成功！');
          this.getList();
        }else{
          message.error(res.msg);
          this.setState({
                confirmLoading:false
          });
        }
      })

     }

  }

  changeFlag=(index,flag)=>{
    this.state.allMenu[index].flag =!flag;
    this.setState({
      allMenu:this.state.allMenu
    })

  }

	handleCheck =(type,a,b,c)=>{
							let self = this.state;
	              if (type == 2) { // 点二级节点
                  //手动插入移出节点
                   if(self.resData.indexOf(self.allMenu[a].menuChilds[b].perms) ==-1){
                     self.resData.push(self.allMenu[a].menuChilds[b].perms);
                   }else{
                     self.resData.splice(self.resData.indexOf(self.allMenu[a].menuChilds[b].perms), 1);
                   }
                  let index = 0;
               self.allMenu[a].menuChilds.map(item => {
                 //遍历二级 看子项里面有多少选中的checkbox
                 if (self.resData.indexOf(item.perms) > -1) {
                   index += 1;
                 }
               })
               if (index > 0) {
                 //二级中有选中的
                 if (self.resData.indexOf(self.allMenu[a].perms) < 0) {
                   //父节未选中时选中当前父节点
                   self.resData.push(self.allMenu[a].perms);
                   if(self.resData.indexOf(self.allMenu[a].menuChilds[b].perms) >-1){
                     //如果当前二级节点选中
                     self.allMenu[a].menuChilds[b].menuChilds.map(item => {
                       //将没有选中的三级全部选中
                       if (self.resData.findIndex((n) => n == item.perms) < 0) {
                         self.resData.push(item.perms)
                       }
                     })
                   }else{
                     //如果当前二级节点未选中
                     self.allMenu[a].menuChilds[b].menuChilds.map(item => {
                       //二级下的三级全部清空
                       if (self.resData.findIndex((n) => n == item.perms)  > -1) {
                         self.resData.splice(self.resData.findIndex((n) => n == item.perms), 1);
                       }
                     })
                   }
                 }else{
                   if(self.resData.indexOf(self.allMenu[a].menuChilds[b].perms) >-1){
                     //如果当前二级节点选中
                     self.allMenu[a].menuChilds[b].menuChilds.map(item => {
                       //将没有选中的三级全部选中
                       if (self.resData.findIndex((n) => n == item.perms) < 0) {
                         self.resData.push(item.perms)
                       }
                     })
                   }else{
                     //如果当前二级节点未选中
                     self.allMenu[a].menuChilds[b].menuChilds.map(item => {
                       //二级下的三级全部清空
                       if (self.resData.findIndex((n) => n == item.perms)  > -1) {
                         self.resData.splice(self.resData.findIndex((n) => n == item.perms), 1);
                       }
                     })
                   }
                 }
               } else {
                   //如果index =0 父节点清空
                   if (self.resData.indexOf(self.allMenu[a].perms) > -1) {
                     self.resData.splice(self.resData.indexOf(self.allMenu[a].perms), 1);
                   }
                   if(self.resData.indexOf(self.allMenu[a].menuChilds[b].perms) >-1){
                     //如果当前二级节点选中
                     self.allMenu[a].menuChilds[b].menuChilds.map(item => {
                       //将没有选中的三级全部选中
                       if (self.resData.findIndex((n) => n == item.perms) < 0) {
                         self.resData.push(item.perms)
                       }
                     })
                   }else{
                     //如果当前二级节点未选中
                     self.allMenu[a].menuChilds[b].menuChilds.map(item => {
                       //二级下的三级全部清空
                       if (self.resData.findIndex((n) => n == item.perms)  > -1) {
                         self.resData.splice(self.resData.findIndex((n) => n == item.perms), 1);
                       }
                     })
                   }
                 }
	              } else if(type==1) {
	                //点一级节点
	                if (self.resData.indexOf(self.allMenu[a].perms) == -1) {
                    self.resData.push(self.allMenu[a].perms);
	                  // 选中
	                  self.allMenu[a].menuChilds.map(item => {
	                    //将没有选中的二级全部选中
	                    if (self.resData.findIndex((n) => n == item.perms) < 0) {
	                      self.resData.push(item.perms)
	                    }
	                    //将没有选中的三级级全部选中
	                    item.menuChilds.map(items =>{
	                      if (self.resData.findIndex((n) => n == items.perms) < 0) {
	                        self.resData.push(items.perms)
	                      }
	                    })
	                  })
	                } else {
                    self.resData.splice(self.resData.indexOf(self.allMenu[a].perms),1);//手动移出
	                  //清楚选中
	                  self.allMenu[a].menuChilds.map(item => {
	                    if (self.resData.findIndex((n) => n == item.perms) > -1) {
	                      self.resData.splice(self.resData.findIndex((n) => n == item.perms), 1);
	                    }
	                    item.menuChilds.map(items =>{
	                      if (self.resData.findIndex((n) => n == items.perms)  > -1) {
	                        self.resData.splice(self.resData.findIndex((n) => n == items.perms), 1);
	                      }
	                    })

	                  })
	                }
	              }else{
                  //手动插入移出节点
                   if(self.resData.indexOf(self.allMenu[a].menuChilds[b].menuChilds[c].perms) ==-1){
                     self.resData.push(self.allMenu[a].menuChilds[b].menuChilds[c].perms);
                   }else{
                     self.resData.splice(self.resData.indexOf(self.allMenu[a].menuChilds[b].menuChilds[c].perms), 1);
                   }

	                //节点三
	                let index = 0;
	                //判断当前节点父节点有几个选中
	                self.allMenu[a].menuChilds[b].menuChilds.map(item => {
	                  if (self.resData.indexOf(item.perms) > -1) {
	                    index += 1;
	                  }
	                })
	                if (index > 0) {
	                  //有已选择中
	                  if (self.resData.indexOf(self.allMenu[a].perms) < 0) {
	                    self.resData.push(self.allMenu[a].perms);
	                  }//选中父父节点
	                  if (self.resData.indexOf(self.allMenu[a].menuChilds[b].perms) < 0) {
	                    self.resData.push(self.allMenu[a].menuChilds[b].perms);
	                  }//选中父节点
	                } else {
	                  let index = 0;
	                  self.allMenu[a].menuChilds.map(item => {
	                    //遍历二级 看子项里面有多少选中的checkbox
	                    if (self.resData.indexOf(item.perms) > -1) {
	                      index += 1;
	                    }
	                  })
	                  if (self.resData.indexOf(self.allMenu[a].perms) > 0&&index==0) {//父兄弟有选中则不清空
	                    self.resData.splice(self.resData.indexOf(self.allMenu[a].perms), 1);
	                  }//清除父父节点

	                  if (self.resData.indexOf(self.allMenu[a].menuChilds[b].perms) > 0) {
	                      self.resData.splice(self.resData.indexOf(self.allMenu[a].menuChilds[b].perms), 1);
	                  }//清除父节点
	                }
	              }

								this.pourIncheck(self.allMenu,self.resData);
                this.setState({
                  allMenu:this.state.allMenu
                })
	}

	onFinishs = () =>{
    this.setState({
          confirmLoading:true
    });
    let addArrayAuth= [],
    			deleteArrayAuth = [];
    		if(this.state.menuIds.sort().toString() === this.state.resData.sort().toString()){
            message.warning('权限未发生变化，无需提交');
            this.setState({
                  confirmLoading:false
            });
    			return
    		}
    		this.state.menuIds.map(element=>{
    			if(!this.state.resData.includes(element)){
    				deleteArrayAuth.push(element)
    			}
    		})
    		this.state.resData.map(element=>{
    			if(!this.state.menuIds.includes(element)){
    				addArrayAuth.push(element)
    			}
    		})

        let ret = new URLSearchParams();
          ret.append("roleCode",this.state.roleCode);
          ret.append("menuIds",addArrayAuth);//新增的权限
          ret.append("deleteMenuIds",deleteArrayAuth)
        API.POST('/common/sys/v1/role/auth',{"roleCode":this.state.roleCode,"menuIds":addArrayAuth,"deleteMenuIds":deleteArrayAuth}).then((res)=>{
         if(res.code === '000000'){
           this.setState({
             authVisible:false,
             confirmLoading:false
           })
           message.success('操作成功！');
           this.getList();
         }else{
           message.error(res.msg);
           this.setState({
                 confirmLoading:false
           });
         }
       })
	}
	render(){
		let stageList = [];
    const paginationProps = {
         showSizeChanger: false,//设置每页显示数据条数
         showQuickJumper: false,
         showTotal: () => `共${this.state.total}条`,
         pageSize: this.state.pageSize,
         total: this.state.total,  //数据的总的条数
         onChange: (current) => this.pageChange(current), //点击当前页码
     }
		//列表
		if (this.state.allMenu &&  this.state.allMenu.length > 0) {
					this.state.allMenu.map((item, index) => (
							 stageList.push(
								 <div className="Collapse"  key={index}>
                   <div className="titleBox" onClick={()=>this.changeFlag(index,item.flag)}><div className="names">{item.name}</div></div>
			 	 					  <div className={`contentBox ${item.flag?'showCon':''}`}>
                       <table className="tableStyle">
											 <tbody>
															 	{
																		item.menuChilds.map((tt,i) =>(
																			<tr key={i}>
																						{
																							i==0?	<td width="185px"  style={{background:"#f8f8f8"}} rowSpan={item.menuChilds.length}>
																									<Checkbox key={index} checked={item.ischeck} onChange={()=>this.handleCheck(1,index)}>{item.name}</Checkbox >
																								</td>:null
																						}
																				 	<td width="185px">
																							<Checkbox key={i}  checked={tt.ischeck} onChange={()=>this.handleCheck(2,index,i)}>{tt.name}</Checkbox >
																					</td>
																					<td >
																						{
																							tt.menuChilds.map((pp,j) =>(
																								<Checkbox key={j}  checked={pp.ischeck} onChange={()=>this.handleCheck(3,index,i,j)}>{pp.name}</Checkbox >
																							))
																						}
																					</td>
																			 </tr>
																		))
																	}
													 </tbody>
										 </table>
                   </div>
			 	 				 </div>
							 )
					 ))
			 }




		return (
			<div>
				<Modal
          title={this.state.title}
          forceRender
          className="moDalF4bg"
          visible={this.state.visible}
          onOk={this.onFinish}
          confirmLoading={this.state.confirmLoading}
          onCancel={this.handleCancel}
          maskClosable={false}
          footer={[
            <Button className="defaultBtn" onClick={this.handleCancel}>
              取消
            </Button>,
            <Button className="goldBtn" onClick={this.onFinish}>
              确定
            </Button>,
          ]}
          width={960}
        >
        <Form
            // {...layout}
             ref={this.formRef}
             className="common_cardsStyle paddingR common_formStyle"
            onFinish={this.onFinish}
          >
            <Row>
							<Form.Item
								label="id"
								name="id"
								style={{display:'none'}}
							>
							<Input />
							</Form.Item>
							<Col  lg={{span:12}}>			
								<Form.Item
										label="公司名称"
										>
									浙江农资集团投资发展有限公司
								</Form.Item>
							</Col>
							<Col  lg={{span:12}}>		
							<Form.Item
									label="角色名称"
									name="name"
									className='tps'
									rules={[
										{
											required: true,
											message: '角色名称',
										},
									]}
									>
								<Input/>
							</Form.Item>
							</Col>
						</Row>
					<Row>
                            <Col span={24}>
								<Form.Item label="角色描述"   className="textareaForm" name="remark">
									<TextArea autoSize={{ minRows: 3, maxRows: 5 }} placeholder="请输入备注"   maxLength={200} showCount/>
								</Form.Item>
                            </Col>
                        </Row>
				</Form>
			</Modal>
			<Modal
				title="授权"
				forceRender
				visible={this.state.authVisible}
        className="moDalZI"
				confirmLoading={this.state.confirmLoading}
				maskClosable={false}
        footer={[
          <Button className="defaultBtnsmall" onClick={this.handleCancels}>
            取消
          </Button>,
          <Button  className="goldBtnsmall" onClick={this.onFinishs}>
            确定
          </Button>,
        ]}
        bodyStyle={{background:'#f4f4f4'}}
				width={960}
			>
				{stageList}
		</Modal>
      <Card bordered={false}   className="common_cardStyle">
        <Row  align="right">
              <Col style={{width:'250px'}}>
                <Input placeholder="请输入角色名称进行查询"  onChange={(e)=>this.setVals(e)}/>
              </Col>
              <Col className="searchs"><Button className="goldBtn"  onClick={() =>this.getList()}>查询</Button></Col>
              <div  className="adds"><Button className="goldBorderBtn"  onClick={() =>this.addItem(1)}>新增</Button></div>
        </Row>
      </Card>
				<Row className="DeptList" style={{margin:'20px'}}>
					<Spin  spinning={this.state.loading} size="large" tip="努力加载中...">
						<Table  rowKey={e => e.id}  scroll={{ x: 1500,}}  className="common_table" rowClassName={(record, index) => tableStyleFun(index)}    columns={this.state.list} dataSource={this.state.data}   pagination={paginationProps}/>
					</Spin>
				</Row>
			</div>
		)
  }
}

export default withRouter(Role)
