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
    testButton.style.visibility = 'hidden'
    testButton.innerText = 'Test'
    document.body.appendChild(testButton)

    const computedStyle = window.getComputedStyle(testButton)

    // 检查多个antd特征样式
    const hasAntdStyles =
        computedStyle.borderRadius !== '0px' ||
        computedStyle.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
        computedStyle.color !== 'rgb(0, 0, 0)' ||
        computedStyle.border !== 'none' ||
        computedStyle.padding !== '0px'

    document.body.removeChild(testButton)

    return {
        loaded: hasAntdStyles,
        borderRadius: computedStyle.borderRadius,
        backgroundColor: computedStyle.backgroundColor,
        color: computedStyle.color,
        border: computedStyle.border,
        padding: computedStyle.padding
    }
}

// 检查自定义样式是否加载 - 修复版本
export const checkCustomStyles = () => {
    const testDiv = document.createElement('div')
    testDiv.className = 'mobile-layout'
    testDiv.style.position = 'absolute'
    testDiv.style.left = '-9999px'
    testDiv.style.visibility = 'hidden'
    document.body.appendChild(testDiv)

    const computedStyle = window.getComputedStyle(testDiv)

    // 修复：100vh 会被转换为像素值，所以我们检查是否有具体的高度值
    // 且不是默认的 auto 或 0
    const minHeightValue = computedStyle.minHeight
    const hasCustomStyles =
        minHeightValue !== 'auto' &&
        minHeightValue !== '0px' &&
        minHeightValue !== 'none' &&
        minHeightValue !== '' &&
        (minHeightValue.includes('px') || minHeightValue.includes('vh'))

    document.body.removeChild(testDiv)

    return {
        loaded: hasCustomStyles,
        minHeight: minHeightValue,
        reason: hasCustomStyles ? '已检测到自定义样式' : `未检测到有效样式，当前值: ${minHeightValue}`
    }
}

// 检查移动端特定样式
export const checkMobileStyles = () => {
    const testHeader = document.createElement('div')
    testHeader.className = 'mobile-header'
    testHeader.style.position = 'absolute'
    testHeader.style.left = '-9999px'
    testHeader.style.visibility = 'hidden'
    document.body.appendChild(testHeader)

    const computedStyle = window.getComputedStyle(testHeader)

    // 检查移动端头部样式特征
    const hasMobileStyles =
        computedStyle.position === 'fixed' ||
        computedStyle.zIndex === '1003' ||
        computedStyle.height === '56px' ||
        computedStyle.backgroundColor !== 'rgba(0, 0, 0, 0)'

    document.body.removeChild(testHeader)

    return {
        loaded: hasMobileStyles,
        position: computedStyle.position,
        zIndex: computedStyle.zIndex,
        height: computedStyle.height,
        backgroundColor: computedStyle.backgroundColor
    }
}

// 检查Less文件是否已编译
export const checkLessCompilation = () => {
    // 检查CSS变量或特定的less编译后的样式
    const testDiv = document.createElement('div')
    testDiv.style.position = 'absolute'
    testDiv.style.left = '-9999px'
    testDiv.style.visibility = 'hidden'

    // 创建一个使用less变量的测试样式
    testDiv.innerHTML = '<div class="mobile-title"><div class="title-main">Test</div></div>'
    document.body.appendChild(testDiv)

    const titleElement = testDiv.querySelector('.title-main')
    let hasLessStyles = false

    if (titleElement) {
        const computedStyle = window.getComputedStyle(titleElement)
        hasLessStyles =
            computedStyle.color !== 'rgb(0, 0, 0)' ||
            computedStyle.fontSize !== '16px' ||
            computedStyle.fontWeight === 'bold' ||
            computedStyle.fontStyle === 'italic'
    }

    document.body.removeChild(testDiv)

    return {
        loaded: hasLessStyles,
        elementFound: !!titleElement
    }
}

// 打印详细的样式检查结果
export const logStyleStatus = () => {
    const antdResult = checkAntdStyles()
    const customResult = checkCustomStyles()
    const mobileResult = checkMobileStyles()
    const lessResult = checkLessCompilation()

    console.group('📊 样式加载状态检查')
    console.log('🎨 Antd样式:', antdResult.loaded ? '✅ 已加载' : '❌ 未加载', antdResult)
    console.log('🎯 自定义样式:', customResult.loaded ? '✅ 已加载' : '❌ 未加载', customResult)
    console.log('📱 移动端样式:', mobileResult.loaded ? '✅ 已加载' : '❌ 未加载', mobileResult)
    console.log('⚙️ Less编译:', lessResult.loaded ? '✅ 已编译' : '❌ 未编译', lessResult)
    console.log('🌍 环境:', process.env.NODE_ENV)
    console.groupEnd()

    return {
        antd: antdResult,
        custom: customResult,
        mobile: mobileResult,
        less: lessResult,
        overall: antdResult.loaded && (customResult.loaded || mobileResult.loaded)
    }
}

// 在开发环境中延迟检查，确保样式已加载
if (process.env.NODE_ENV === 'development') {
    // 延迟更长时间，确保Less编译完成
    setTimeout(() => {
        logStyleStatus()
    }, 2000)
}

// 手动样式检查函数 - 供控制台调用
export const manualStyleCheck = () => {
    console.clear()
    console.log('🔍 手动样式检查开始...')

    const result = logStyleStatus()

    console.log('\n📋 检查总结:')
    if (result.overall) {
        console.log('✅ 样式系统工作正常')
    } else {
        console.log('❌ 发现样式问题，建议检查:')
        if (!result.antd.loaded) console.log('  - Antd 样式文件未正确加载')
        if (!result.custom.loaded && !result.mobile.loaded) console.log('  - 自定义样式文件未正确加载')
        if (!result.less.loaded) console.log('  - Less 文件未正确编译')
    }

    console.log('\n💡 如果在测试环境发现问题，请检查:')
    console.log('  1. 网络请求中的 CSS 文件是否加载成功')
    console.log('  2. 构建产物中是否包含样式文件')
    console.log('  3. CDN 或静态资源服务是否正常')

    return result
}

// 添加到全局对象，方便调试
if (typeof window !== 'undefined') {
    window.checkStyles = manualStyleCheck
    window.styleDebug = {
        checkAntd: checkAntdStyles,
        checkCustom: checkCustomStyles,
        checkMobile: checkMobileStyles,
        checkLess: checkLessCompilation,
        checkAll: logStyleStatus
    }
} 