import { useState, useEffect } from 'react'

// 检测是否为移动设备
export const isMobile = () => {
    // return true
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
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

// 检测是否为移动端（基于屏幕尺寸）
export const useIsMobile = () => useMediaQuery('(max-width: 768px)')

// 获取当前设备类型
export const getDeviceType = () => {
    if (typeof window === 'undefined') return 'desktop'

    const width = window.innerWidth
    if (width < 768) return 'mobile'
    if (width < 992) return 'tablet'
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