import { get, post } from '@/config/request'

// 列表查询
export function getCacheConfigList(param) {
    return post({
        url: 'eventPointCacheConfig/queryList',
        param,
        showMsg: true,
    })
}

// 保存（新增/更新）
export function saveCacheConfig(data) {
    return post({
        url: 'eventPointCacheConfig/save',
        data,
    })
}

// 详情
export function getCacheConfigDetail(data) {
    return post({
        url: 'eventPointCacheConfig/detail',
        data,
    })
}

// 删除
export function deleteCacheConfig(data) {
    return post({
        url: 'eventPointCacheConfig/delete',
        data,
        showMsg: true,
    })
}

// 上下线（发布）
export function enableCacheConfig(data) {
    return post({
        url: 'eventPointCacheConfig/enable',
        data,
    })
}


