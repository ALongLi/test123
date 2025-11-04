import BasePage, { withNavigation } from '@/components/BasePage'
import ViewDetail from '@/views/event-point-cache-config/Detail'

class Page extends BasePage {
    static menuRule = ['cache_config:edit', 'B00000335']
    render() {
        return <ViewDetail {...this.props} />
    }
}

export default withNavigation(Page)


