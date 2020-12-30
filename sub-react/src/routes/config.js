import Login from '../view/Login.jsx';
import System from '../view/System.js';
import Bus from '../view/Bus.js';
import Bus22 from '../view/Bus22.js';
import UBus from '../view/user/Bus.js';
import UBus22 from '../view/user/Bus22.js';
import Dashboard from '../view/dashboard.js';
//工作态路由结构
const routes = [
  {
    path: "/login",
    component: Login,
    exact: true,
  },
  {
    path: "/",
    component: System,
    auth:false,
    routes: [
      {
        path: "/dashboard",
        component: Dashboard,
        exact: true,
        auth:false,
      },
      {
        path: "/bus",
        component: Bus,
        exact: true,
        auth:false,
      },
      {
        path: "/bus22",
        component: Bus22,
        exact: true,
        auth:false,
      },
      {
        path: "/user/bus",
        component: UBus,
        exact: true,
        auth:false,
      },
      {
        path: "/user/bus22",
        component: UBus22,
        exact: true,
        auth:false,
      },
    ]
  }
];


//配置实际结构
const mockroute = [
  {
    path:'/dashboard',
    name:'首页',
    component:Dashboard,
    children:[]
  },
  {
    path:'/user',
    name:'权限管理',
    component:'',
    children:[
      {
        path: "/user/bus22",
        component: UBus22,
        name:'菜单管理',
      },
      {
        path: "/user/bus",
        component: UBus,
        name:'用户管理',
      },
    ]
  },
  {
    path:'/',
    name:'客户管理',
    component:'',
    children:[
      {
        path: "/bus22",
        component: UBus,
        name:'菜单管理',
      },
      {
        path: "/bus",
        component: Bus,
        name:'用户管理',
      },
    ]
  },
]


// export default routes;
export {routes,mockroute}
