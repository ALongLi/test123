import { useState, useEffect } from 'react'

// 检测是否为移动设备
export const isMobile = () => {
    // return true
    return /android|iphone|Mac|ipad|ipod|blackberry|iemobile|opera mini|mobile|tablet|phone|harmonyos/i.test(
        navigator.userAgent.toLowerCase()
    )
}

// 检测屏幕尺寸
export const useMediaQuery = (query) => {
    const [matches, setMatches] = useState(false)

    useEffect(() => {
        const media = window.matchMedia(query)
        if (media.matches !== matches) {
            setMatches(media.matches)
        }

        const listener = () => setMatches(media.matches)
        media.addEventListener('change', listener)

        return () => media.removeEventListener('change', listener)
    }, [matches, query])

    return matches
}

// 获取当前设备类型
export const getDeviceType = () => {
    if (typeof window === 'undefined') return 'desktop'

    const userAgent = navigator.userAgent.toLowerCase()

    // 检测移动设备
    if (/android|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile|tablet|phone|harmonyos/i.test(userAgent)) {
        // 进一步区分手机和平板
        if (/ipad|tablet/i.test(userAgent) ||
            (/android/i.test(userAgent) && !/mobile/i.test(userAgent))) {
            return 'tablet'
        }
        return 'mobile'
    }

    return 'desktop'
}

// 获取设备详细信息
export const getDeviceInfo = () => {
    const userAgent = navigator.userAgent
    const isMobileDevice = isMobile()
    const deviceType = getDeviceType()
    const screenWidth = window.innerWidth
    const screenHeight = window.innerHeight

    return {
        isMobile: isMobileDevice,
        deviceType,
        screenWidth,
        screenHeight,
        userAgent,
        platform: navigator.platform,
        language: navigator.language
    }
}