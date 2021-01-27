import React,{Component} from 'react';
import {SystemRouter} from '../routes/index';
import {mockroute} from '../routes/config';
import {withRouter} from "react-router-dom";
import 'antd/dist/antd.css';
import '../style/index.css';
import '@assets/css/system.scss';
import '@assets/css/public.scss';
import LogoImg from '@assets/image/innerLogo.png'
import * as API from '@api/index'
import { Layout, Menu, Dropdown, message} from 'antd';

const { Header, Content, Footer, Sider } = Layout;
const { SubMenu } = Menu;
class System extends Component  {
  state = {
    collapsed: false,
    menuTreeNode:[],
    flag:true,
    routers:[]
  };
  componentDidMount(){
    const menuTreeNode =this.renderTree(mockroute);
    this.setState({
      menuTreeNode: menuTreeNode
    });
  }
  componentDidUpdate(){
    if(this.state.flag){
      API.GET('/sys/v1/menu/list').then((res)=>{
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
            <SubMenu key={item.path}  title={item.name}>
              {this.renderTree(item.children)}
            </SubMenu>
          )
        }else{
          return(
            <Menu.Item key={item.path} title={item.name} >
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
       iconCls: data[i].iconCls,
       remark:data[i].remark
     }
     var children = data[i].menuChilds;
     if(children.length>0){
       arr[i]= Object.assign({}, arr[i], {children:[]})
       for (var j = 0; j < children.length; j++) {
         let y =require(`../${children[j].path}`).default;
         arr[i].children[j] = {
                 path: children[j].href,
                 component:y,
                 name: children[j].name,
                 meta:children[j].meta
         }
       }
     }
   }
   return arr;
 };

  onCollapse = collapsed => {
    this.setState({ collapsed });
  };
  handleClick = e => {
    let tt =this.state.mockroute;
    let pp =[];
    for(var i in tt){
      for(var j in tt[i].children){
        if(tt[i].children[j].path == e.key){
          pp = tt[i].children[j].meta||[];
          console.log(pp);
        }
    }
  }
    this.props.history.push({
      pathname:e.key,
      state:pp
    })
  };



  onClick = ({ key }) => {
    if(key==1){
      API.GET('/sys/v1/login/logout').then(res=>{
        if(res.code=='000000'){
         this.props.history.push('/login')
         window.localStorage.clear();
        }else{
          message.error(res.msg)
        }
      })
    }
  };
  render(){
     const { collapsed } = this.state;
     const menu = (
       <Menu onClick={this.onClick}>
         <Menu.Item key={1}>登出</Menu.Item>
       </Menu>
     );
      return (
      // 渲染菜单是需要树状路由结构
        // 渲染systemRouter是需要平级路由结构的
            <Layout>
                <Header className="header">
                    <div className="headeRbox">
                      <img src={LogoImg} style={{width:142,height:30,marginLeft:'45px'}}/>
                        <Dropdown overlay={menu}>
                    			<a style={{color:'#fff',fontWeigith:'bold'}} onClick={e => e.preventDefault()}>
                    				你好，{JSON.parse(window.localStorage.getItem('user')).name}
                    				<span style={{
                    								width: '0',
                    								height: '0',
                    								borderLeft: '4px solid transparent',
                    								borderRight: '4px solid transparent',
                    								borderTop: '8px solid #fff',
                    								marginTop:'20px',
                    								position: 'relative',
                    								top: '14px',
                    								marginLeft: '5px',
                    					}}></span>
                    			</a>
                    		</Dropdown>
                    </div>
                </Header>
                <Layout>
                  <Sider width={200} className="site-layout-background">
                    <Menu theme="dark" defaultSelectedKeys={['1']} mode="inline"   onClick={this.handleClick}>
                      {this.state.menuTreeNode}
                    </Menu>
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
      );
  }
}
export default withRouter(System);
