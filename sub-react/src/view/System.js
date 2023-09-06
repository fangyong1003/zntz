import React,{Component} from 'react';
import {SystemRouter} from '../routes/index';
import {mockroute} from '../routes/config';
import {withRouter} from "react-router-dom";
import 'antd/dist/antd.css';
import '../style/index.css';
import '@assets/css/system.scss';
import '@assets/css/public.scss';
import LogoImg from '@assets/image/innerLogo.png'
import ellise from '@assets/image/ellise.png'
import elliseb from '@assets/image/elliseb.png'
import * as API from '@api/index'
import {  MenuUnfoldOutlined,
  MenuFoldOutlined,} from '@ant-design/icons';
import Icon from '@ant-design/icons';
<<<<<<< HEAD
import { Layout, Menu, Dropdown, message, Modal, Button, Card, Form, Row, Col, Input,Popover  } from 'antd';
=======
import { Layout, Menu, Dropdown, message, Modal, Button, Card, Form, Row, Col, Input,Popover } from 'antd';
>>>>>>> origin/zntz_feature_amc

const { Header, Content, Sider } = Layout;
const { SubMenu } = Menu;
const MenuIcon = ({imgStyle, imgSrc}) => (
  <Icon
    component={() => (
      <img
        style={{width: '1em', height: '1em', ...imgStyle}}
        src={imgSrc}
        alt="icon"
      />
    )}
  />
)
class System extends Component {
    formRef = React.createRef()
  	state = {
  			collapsed: false,
			visible:false,
  			menuTreeNode:[],
  			flag:true,
  			routers:[],
			visible:false,
  			infoVisible:false,
  			pwdVisible:false,
        	openKeys:[]
  	};
	componentDidMount(){
		const menuTreeNode =this.renderTree(mockroute);
		this.setState({
			menuTreeNode: menuTreeNode
		});
	}
  componentDidUpdate(){
    if(this.state.flag){
      API.GET('/common/sys/v1/menu/list').then((res)=>{
        if(res.code === '000000'){
          const pp =this.routerfilter(res.data)
          const menuTreeNode =this.renderTree(pp);
          this.setState({
            mockroute:pp,
            menuTreeNode: menuTreeNode,
            flag:false
          });
        }
      })
    }
  }
  renderTree = (data) =>{
    if(data!=null){
      return data.map((item) =>{
        if(item.children&&item.children.length>0){
          return (
            <SubMenu key={item.href} icon={<MenuIcon imgSrc={require(`@/assets/image/${item.iconCls}`)} imgStyle={{marginBottom: 5}} />}  title={item.name}>
              {this.renderTree(item.children)}
            </SubMenu>
          )
        }else{
          return(
            <Menu.Item key={item.href} title={item.name} >
              {item.name}
            </Menu.Item>
          )
        }
      })
    }
  }

  routerfilter(data){
   let arr = [];
   for (var i = 0; i < data.length; i++) {
     arr[i] = {
       path:data[i].path,
       name:data[i].name,
       component: '',
	   href:data[i].href,
       iconCls: data[i].iconCls,
       remark:data[i].remark
     }
     var children = data[i].menuChilds;
     if(children.length>0){
       arr[i]= Object.assign({}, arr[i], {children:[]})
       for (var j = 0; j < children.length; j++) {
         let y =require(`../${children[j].path}`).default;
         arr[i].children[j] = {
                 href: children[j].href,
				 path:children[j].path,
                 component:y,
                 name: children[j].name,
                 meta:children[j].meta
         }
       }
     }
   }
   return arr;
 };

 toggleCollapsed = () => {
   this.setState({
     collapsed: !this.state.collapsed,
   });
 };
	handleClick = e => {
		let tt =this.state.mockroute;
		let pp =[];
		for(var i in tt){
		for(var j in tt[i].children){
			if(tt[i].children[j].href == e.key){
				pp = tt[i].children[j].meta||[];
			}
		}
	}
		this.props.history.push({
			pathname:e.key,
			state:pp
		})
	};

	onClick = async ({ key }) => {
		if(key==1){//个人信息
			this.infoVisibleToggle();
		}else if(key==2){//修改密码
			await this.formRef.current.resetFields();
			this.setState({
				pwdVisible:true
			})
		}else if(key==3){//登出
			API.GET('/common/sys/v1/login/logout').then(res=>{
				if(res.code=='000000'){
					this.props.history.push('/login')
					window.localStorage.clear();
				}else{
					message.error(res.msg)
				}
			})
		}
	};
	infoVisibleToggle = () => {
		this.setState({
			infoVisible:!this.state.infoVisible,
		})
	}
	submitPwd = async () => {
		const values = await this.formRef.current.validateFields();
		API.GET('/common/sys/v1/operator/pwd/reset',values).then(res=>{
			if(res.code=='000000'){
				this.props.history.push('/login')
				window.localStorage.clear();
			}else{
				message.error(res.msg)
			}
		})
	}
	cancelPwd = () => {
		this.setState({
			pwdVisible:false
		})
	}

	//新密码一致校验
	handleCheckPwd = async (rules,value,callback) => {
		let cfmPwd = await  this.formRef.current.getFieldValue('renewPass');
		if(cfmPwd && cfmPwd != value){
			return Promise.reject(new Error('两次密码输入不一致'))
		}else{
			return Promise.resolve();
		}
	}

	//确认密码校验一致
	handleCfmPwd = async (rules,value,callback) => {
		let loginpass = await  this.formRef.current.getFieldValue('newPwd');
		if(loginpass && loginpass != value){
			return Promise.reject(new Error('两次密码输入不一致'))
		}else{
			return Promise.resolve();
		}
	}

  setOpen=(openKeys)=>{
    if(openKeys.length===1||openKeys.lenght==0){
      this.setState({
        openKeys
      })
      return
    }
    const latest =openKeys[openKeys.length-1]
    if(latest&&latest.includes(openKeys[0])){
      this.setState({
        openKeys
      })
    }else{
      this.setState({
        openKeys:[latest]
      })
    }
  }

  changes=(flag)=>{
	this.setState({
		visible:flag,
	});
  }

  go =(item)=>{
	window.open(`${item.url}?token=${window.localStorage.accessToken}`,'_blank')
  }

  	render(){
		const menu = (
			<Menu onClick={this.onClick}>
				<Menu.Item key={1}>个人信息</Menu.Item>
				<Menu.Item key={2}>修改密码</Menu.Item>
				<Menu.Item key={3}>登出</Menu.Item>
			</Menu>
		);

		const content = (
			<div>
				<div>西湖小贷</div>
				<div>星沃</div>
			</div>
		)
		const layouts = {
			labelCol: { span: 6 },
			wrapperCol: { span: 16 },
		};
		const userInfo = JSON.parse(window.localStorage.getItem('user'));
		const {openKeys} =this.state;
		const path = this.props.location.pathname;
		if(path!=''&&openKeys.length==0){
			//刷新回显
			for(var i in this.state.mockroute){
				for(var j in this.state.mockroute[i].children){
					if(this.state.mockroute[i].children[j].href == path){
						openKeys.push(this.state.mockroute[i].href)
					}
				}
			}
		}

		// 渲染菜单是需要树状路由结构
		// 渲染systemRouter是需要平级路由结构的
		return (

			<>
				<Layout>
					<Header className="header">
						<div className="headeRbox">
<<<<<<< HEAD
							<div>
								<span >
								{this.state.collapsed ? <MenuUnfoldOutlined style={{color:'#fff'}} onClick={this.toggleCollapsed}/> : <MenuFoldOutlined style={{color:'#fff'}} onClick={this.toggleCollapsed}></MenuFoldOutlined>}
							</span>
								<img src={LogoImg} style={{width:142,height:30,marginLeft:'30px'}}/>
							</div>
							<div>
								<Popover placement="bottom" content={menu} title={null}   visible={this.state.visible} trigger="hover"  onVisibleChange={this.changes}>
=======
              <div>
				<span >
                {this.state.collapsed ? <MenuUnfoldOutlined style={{color:'#fff'}} onClick={this.toggleCollapsed}/> : <MenuFoldOutlined style={{color:'#fff'}} onClick={this.toggleCollapsed}></MenuFoldOutlined>}
              </span>
              	<img src={LogoImg} style={{width:142,height:30,marginLeft:'30px'}}/>
              </div>
			  <div>
			  					<Popover placement="bottom" content={menu} title={null}   visible={this.state.visible} trigger="hover"  onVisibleChange={this.changes}>
>>>>>>> origin/zntz_feature_amc
										{
											this.state.visible?<img src={elliseb}  style={{marginRight:'15px'}}/>:<img src={ellise} style={{marginRight:'15px'}}/>
										}
								</Popover >
								<Dropdown overlay={menu}>
<<<<<<< HEAD
									<a style={{color:'#fff',fontWeigith:'bold'}} onClick={e => e.preventDefault()}>
										<span>你好，{JSON.parse(window.localStorage.getItem('user')).name}</span>
										<span style={{width: '0',height: '0',borderLeft: '4px solid transparent',borderRight: '4px solid transparent',borderTop: '8px solid #fff',marginTop:'20px',position: 'relative',top: '14px',marginLeft: '5px',}}></span>
									</a>
								</Dropdown>
							</div>
=======
								<a style={{color:'#fff',fontWeigith:'bold'}} onClick={e => e.preventDefault()}>
									<span>{JSON.parse(window.localStorage.getItem('user')).operator.name}</span>
									<span style={{width: '0',height: '0',borderLeft: '4px solid transparent',borderRight: '4px solid transparent',borderTop: '8px solid #fff',marginTop:'20px',position: 'relative',top: '14px',marginLeft: '5px',}}></span>
								</a>
							</Dropdown>							

			  </div>
							
>>>>>>> origin/zntz_feature_amc
						</div>
					</Header>
					<Layout>
						<Sider width={200} className="site-layout-background"  collapsed={this.state.collapsed}>
							<Menu theme="dark" selectedKeys={[path]} mode="inline" openKeys={openKeys} onOpenChange={this.setOpen} onClick={this.handleClick}>{this.state.menuTreeNode}</Menu>
						</Sider>
						<Layout style={{ padding: '10px' }}>
							<Content style={{ margin: '16px',background:'#fff' }}>
								<div className="site-layout-background mainBox" >
									<SystemRouter  style={{ float:'left' }}/>
								</div>
							</Content>
						</Layout>
					</Layout>
				</Layout>
                <Modal title="个人信息" visible={this.state.infoVisible} onOk={this.infoVisibleToggle} onCancel={this.infoVisibleToggle} style={{minWidth:'640px'}} footer={null} centered>
                    <Card title="基本信息">
						<Form {...layouts}>
							<Row>
								<Col span={12}>
									<Form.Item label="部门：">{userInfo.deptName}</Form.Item>
								</Col>
								<Col span={12}>
									<Form.Item label="角色名称：">{userInfo.roleNames}</Form.Item>
								</Col>
							</Row>
							<Row>
								<Col span={12}>
									<Form.Item label="姓名：">{userInfo.name}</Form.Item>
								</Col>
								<Col span={12}>
									<Form.Item label="用户名：">{userInfo.userName}</Form.Item>
								</Col>
							</Row>
							<Row>
								<Col span={12}>
									<Form.Item label="手机号：">{userInfo.mobile}</Form.Item>
								</Col>
								<Col span={12}>
									<Form.Item label="邮箱：">{userInfo.email}</Form.Item>
								</Col>
							</Row>
							<Row>
								<Col span={12}>
									<Form.Item label="工号：">{userInfo.userNo}</Form.Item>
								</Col>
								<Col span={12}>
									<Form.Item label="入职时间：">{userInfo.entryTime}</Form.Item>
								</Col>
							</Row>
						</Form>
                    </Card>
                </Modal>
				<Modal title="修改密码" visible={this.state.pwdVisible} forceRender onOk={this.submitPwd} onCancel={this.cancelPwd} style={{minWidth:'640px'}} centered
					footer={[
					<Button className="defaultBtn" onClick={this.cancelPwd}>取消</Button>,
					<Button className="goldBtn" onClick={this.submitPwd}>确定</Button>,
				]}>
                    <Card title="修改密码">
						<Form {...layouts} name="basic" ref={this.formRef} className="common_formStyle">
							<Row>
								<Col span={24}>
									<Form.Item label="原密码：" name="oldPwd" rules={[{required: true,message: '请输入'}]}>
										<Input.Password/>
									</Form.Item>
								</Col>
							</Row>
							<Row>
								<Col span={24}>
									<Form.Item label="新密码：" name="newPwd" rules={[
										{required: true,message: '请输入'},
										{validator:(rules,value,callback)=>this.handleCheckPwd(rules,value,callback)}]}>
										<Input.Password/>
									</Form.Item>
								</Col>
							</Row>
							<Row>
								<Col span={24}>
									<Form.Item label="确认新密码：" name="renewPass" rules={[
										{required: true,message: '请输入'},
										{validator:(rules,value,callback)=>this.handleCfmPwd(rules,value,callback)}]}>
										<Input.Password/>
									</Form.Item>
								</Col>
							</Row>
						</Form>
                    </Card>
                </Modal>
			</>
		);
  	}
}
export default withRouter(System);
