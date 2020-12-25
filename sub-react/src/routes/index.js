// import Loadable from 'react-loadable'
import Login from '../pages/login'
import Dashboard from '../pages/main/dashboard'
 const routes = [
   {
     path: '/',
     component: Login,
     exact:true
   },
   {
     path: '/dashboard',
     component: Dashboard
   },
   {
     path: '/tab',
     component: Dashboard
   },
   {
     path: '/tab1',
     component: Dashboard
   }
 ];
export default routes;
