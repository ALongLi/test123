import React,{Component} from 'react';
import './index.ctc.css'
import './index.less'

export default class ForBidden extends Component {
  render() {
    return (
      <div className="mt100 df jcc">
          <div className="df aic">
                <div className="fs128 ce7505a code">403</div>
                <div className="ml40 fs20">
                    <div>Oops! 没有权限</div>
                    <div>没有权限，请联系管理员</div>
                </div>
          </div>
      </div>
    )
  }
}