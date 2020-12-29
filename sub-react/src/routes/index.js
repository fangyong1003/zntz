import Login from '../pages/login'
<<<<<<< HEAD

export default [
  {
    path: '/',
    component: Login,
    childRoutes: [
      {
        path:'/',
        component: Login,
        // Loadable({
        //   loader:() => import('../pages/login'),
        //   LoadingComponent:() => null,
        // }),
        children: [
          {path: '/login', component: Login},
        ]
      }
    ]
  }
=======
import Index from '../pages/main/dashboard'
import PP from '../pages/main/pp'
// 菜单相关路由
export const menus = [
    { path: '/rush',  name: '123', component: PP,},
]
//登录、首页、404路由
export const main = [
    { path: '/login', exact: true, name: '登录', component: Login },
    { path: '/',  name: '首页', component: Index, routes: menus },
>>>>>>> d2a25e53b5bc00258a7e22db72fe932683ebfd43
]

export const routerExport =  {
    main, menus
}
