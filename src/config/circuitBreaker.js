export const circuitBreakerStatusEnum = {
    'run': '启用中',
    'open': '已熔断',
    'close': '关闭'
}

const circuitBreakerStatusColorMap = {
    'run': 'green',
    'open': 'red',
    'close': 'blue' // 或者您可以选择其他颜色，比如灰色
};

export const circuitBreakerOpenEnum = {
    'run': '启用中',
    'open': '已熔断'
}

export const circuitBreakerCloseEnum = {
    'close': '关闭'
}

export const thresholdTypeEnum = {
    'absolute': '绝对值（笔数）',
    'percentage': '百分比（比例）'
}
