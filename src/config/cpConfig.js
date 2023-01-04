import {platform,platformEnum} from '@/utils'
const cpPrefix = {
    [platformEnum.SC]: 'CP7800',
    [platformEnum.JD]:'CP7700'
}
export function getCpPre() {
    if (platform ==platformEnum.SC) {
        return cpPrefix.sc
    }
    return cpPrefix.jd
}