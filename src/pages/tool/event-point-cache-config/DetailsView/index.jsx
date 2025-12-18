import BasePage, { withNavigation } from '@/components/BasePage'
import ViewDetails from '@/views/event-point-cache-config/DetailsView'

class Page extends BasePage {
    static menuRule = ['cache_config:view', 'B00000336']
    render() {
        return <ViewDetails {...this.props} />
    }
}

export default withNavigation(Page)


