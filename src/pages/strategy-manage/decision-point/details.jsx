/*
 * @Description: 决策分管理-编辑/新建页面
 */
import React from 'react'
import BasePage, { MyHocPage } from '@/components/BasePage'
import { connect } from 'react-redux'
import Details from '@/views/StrategyManage/DesionPoint/Details'
import { getRiskLevelDetail } from '@/services/strategy-manage'

@MyHocPage
class Index extends BasePage {
    static menuRule = ['decision_code:edit']
    constructor(props) {
        super(props)
    }
    async componentDidMount() {
        const { type = '', configNo = '', ruleVersion = '' } = this.props.query || {}
        let details = {}
        if (type !== 'add' && configNo) {
            const res = await getRiskLevelDetail({ configNo, ruleVersion })
            if (res.code === '0') {
                details = res.body || {}
            }
        }
        this.setState({ type, details })
    }
    render() {
        const { type, details } = this.state || {}
        return (
            <div className="main-con">
                <h3 className="main-title">{type === 'add' ? '新建决策分' : '编辑决策分'}</h3>
                <Details {...this.props} type={type} details={details} />
            </div>
        )
    }
}
function mapStateToProps(state) {
    return {}
}
export default connect(mapStateToProps)(Index) 