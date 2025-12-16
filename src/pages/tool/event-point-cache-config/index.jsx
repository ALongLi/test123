import BasePage, { withNavigation } from '@/components/BasePage'
import ViewList from '@/views/event-point-cache-config'

class Page extends BasePage {
    static menuRule = ['cache_config:view', 'B00000336']
    render() {
        return <ViewList {...this.props} />
    }
}

export default withNavigation(Page)


