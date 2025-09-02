import { requestNSE as request } from '@/config/request'

// 分页查询
export async function queryPageList(param) {
    let res = await request({
        url: 'riskLabel/list',
        method: 'POST',
        param,
        showMsg: 'notification',
    })
    if (res.code === '0') {
        return {
            data: res.body?.data || [],
            success: true,
            total: res.body?.totalCount,
        }
    }
    return {
        data: [],
        success: true,
        total: 0,
    }
}

// 详情
export async function getDetail(param) {
    return request({
        url: 'riskLabel/detail',
        method: 'GET',
        param,
        showMsg: true,
    })
}

// 保存
export async function save(param) {
    return request({
        url: 'riskLabel/save',
        method: 'POST',
        param,
        showMsg: 'notification',
    })
}

// 编辑
export async function edit(param) {
    return request({
        url: 'riskLabel/edit',
        method: 'POST',
        param,
        showMsg: 'notification',
    })
}

// 上下线：true 上线 false 下线
export async function applyEnable(param) {
    return request({
        url: 'riskLabel/enable',
        method: 'POST',
        param,
        showMsg: 'notification',
    })
}

// 批量删除
export async function deleteById(param) {
    return request({
        url: 'riskLabel/delete',
        method: 'POST',
        param,
        showMsg: 'notification',
    })
}

// 请求出参特征的系统属性
export async function getAtt(param) {
    return request({
        url: 'riskLabel/getAtt',
        method: 'GET',
        param,
        showMsg: true,
    })
}

// 请求出参分类类别
export async function getCategory(param) {
    return request({
        url: 'riskLabel/getCategory',
        method: 'GET',
        param,
        showMsg: true,
    })
}
