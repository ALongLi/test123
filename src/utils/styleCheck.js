/**
 * 样式检查工具
 * 用于验证关键样式是否正确加载
 */

// 检查antd样式是否加载
export const checkAntdStyles = () => {
    const testButton = document.createElement('button')
    testButton.className = 'ant-btn ant-btn-primary'
    testButton.style.position = 'absolute'
    testButton.style.left = '-9999px'
    testButton.innerText = 'Test'
    document.body.appendChild(testButton)

    const computedStyle = window.getComputedStyle(testButton)
    const hasAntdStyles = computedStyle.borderRadius !== '0px' ||
        computedStyle.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
        computedStyle.color !== 'rgb(0, 0, 0)'

    document.body.removeChild(testButton)

    return {
        loaded: hasAntdStyles,
        borderRadius: computedStyle.borderRadius,
        backgroundColor: computedStyle.backgroundColor,
        color: computedStyle.color
    }
}

// 检查自定义样式是否加载
export const checkCustomStyles = () => {
    const testDiv = document.createElement('div')
    testDiv.className = 'mobile-layout'
    testDiv.style.position = 'absolute'
    testDiv.style.left = '-9999px'
    document.body.appendChild(testDiv)

    const computedStyle = window.getComputedStyle(testDiv)
    const hasCustomStyles = computedStyle.minHeight === '100vh'

    document.body.removeChild(testDiv)

    return {
        loaded: hasCustomStyles,
        minHeight: computedStyle.minHeight
    }
}

// 打印样式检查结果
export const logStyleStatus = () => {
    const antdResult = checkAntdStyles()
    const customResult = checkCustomStyles()

    console.group('样式加载状态检查')
    console.log('Antd样式:', antdResult.loaded ? '✅ 已加载' : '❌ 未加载', antdResult)
    console.log('自定义样式:', customResult.loaded ? '✅ 已加载' : '❌ 未加载', customResult)
    console.log('环境:', process.env.NODE_ENV)
    console.groupEnd()

    return {
        antd: antdResult,
        custom: customResult
    }
}

// 在开发环境中自动检查
if (process.env.NODE_ENV === 'development') {
    setTimeout(() => {
        logStyleStatus()
    }, 1000)
} 