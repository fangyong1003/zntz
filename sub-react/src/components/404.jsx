import React, {Component} from 'react'
import { withRouter } from 'react-router-dom'
import '@assets/css/public.scss'
import not_Fund from '@assets/image/not_found.png'
class CrmShows extends Component {
	render(){
		return (
			<div className='fornot'>
				<img src={not_Fund}/>
				<p>正在努力开发中...</p>
			</div>
		)
  }
}

export default withRouter(CrmShows) 
