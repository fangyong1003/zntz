// import Loadable from 'react-loadable'
import Login from '../pages/login'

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
]
