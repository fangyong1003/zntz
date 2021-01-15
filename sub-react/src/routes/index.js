import React, {Component} from 'react';
import * as API from '@api/index';
import Login from '@view/Login.jsx';
import System from '@view/System.js';
import {
  HashRouter as Router,
  Switch,
  Route,
  Redirect,
} from "react-router-dom";
/*一级路由*/



class First extends Component {
  state={
    router:[
      {
        path: "/login",
        component: Login,
        exact: true,
      },
      {
        path: "/",
        component: System,
        routes:[]
      }
    ]
  }
  componentWillMount(){
    this.getRouter();
  }
  getRouter(){
    console.log(111);
   API.GET('/sys/v1/menu/list').then((res)=>{
     if(res.code === '000000'){
       let pp =res.data;
       let tt =[];
       for(var i in pp){
         for(var j in pp[i].menuChilds){
           let x =require(`../${pp[i].menuChilds[j].path}`).default;
           tt.push(
             {
                 path: pp[i].menuChilds[j].href,
                 component:x,
                 exact: true,
               }
           )
           let routes = [
             {
               path: "/login",
               component: Login,
               exact: true,
             },
             {
               path: "/",
               component: System,
               routes:[]
             }
           ];
           routes[1].routes =tt;
           this.setState({
             router:routes
           })
         }
       }
     }
   }), function (err) {
     console.log(err);
   }
  };
  render(){
    return (
      <Router>
        <Switch>
          {this.state.router.map((route, i) => {
              if(route.path=='/login'){
                return (<RouteWithSubRoutes key={i} {...route} />)
              }else{
                return (
                  <PrivateRoute key={i} path={route.path}>
                    <route.component/>
                  </PrivateRoute>
                )
              }
            }
          )}
        </Switch>
      </Router>
    );
  }
}
/*二级路由*/
class SystemRouter extends Component {
  state={
    router:[]
  }
  componentWillMount(){
    this.getRouter();
  }
  getRouter(){
   API.GET('/sys/v1/menu/list').then((res)=>{
     if(res.code === '000000'){
       let pp =res.data;
       let tt =[];
       for(var i in pp){
         for(var j in pp[i].menuChilds){
           let x =require(`../${pp[i].menuChilds[j].path}`).default;
           tt.push(
             {
                 path: pp[i].menuChilds[j].href,
                 component:x,
                 exact: true,
               }
           )
           this.setState({
             router:tt
           })
         }
       }
     }
   })
  };
  render(){
    return (
        <Switch>
          {this.state.router.map((route, i) => {
              if(route.path=='/login'){
                return (<RouteWithSubRoutes key={i} {...route} />)
              }else{
                  console.log(route.component);
                return (
                  <PrivateRoute key={i} path={route.path}>
                    <route.component/>
                  </PrivateRoute>
                )
              }
          })}
        </Switch>
    );
  }
}



export {
  First, SystemRouter
};
// A special wrapper for <Route> that knows how to
// handle "sub"-routes by passing them in a `routes`
// prop to the component it renders.
/*开放路由*/
function RouteWithSubRoutes(route) {
  return (
    <Route
      exact={route.exact}
      path={route.path}
      render={props => (
        // pass the sub-routes down to keep nesting
        <route.component {...props} routes={route.routes}/>
      )}
    />
  );
}
/*登录检测路由*/
function PrivateRoute({children}){
  let isLogin = JSON.parse(window.localStorage.getItem('user'));
  return (
    <Route
      render={props =>
        isLogin ? (
          children
        ) : (
          <Redirect
            {...props}
            to={{
              pathname: "/login",
            }}
          />
        )
      }
    />
  );
}
