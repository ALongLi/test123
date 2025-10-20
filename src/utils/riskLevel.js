/**
 * 决策分区间解析与匹配工具
 * 支持的 levelRange 片段格式：
 *  - 精确值："80"
 *  - 区间："[0,80)", "(80,+)", "(-,100]", "(1,2)", "[1,2]" 等
 *  - 多片段并集：片段之间用 "," 或 "&" 分隔（均视为并集）
 */

/**
 * 将一个 levelRange 字符串解析为片段匹配器数组
 * @param {string} rangeStr
 * @returns {(score:number)=>boolean} 返回一个对该 levelRange 的整体判断函数
 */
export function buildLevelRangeMatcher(rangeStr = '') {
    if (!rangeStr || typeof rangeStr !== 'string') {
        return () => false
    }

    // 仅支持以 & 分隔（片段并集）；不要按逗号分隔，避免打断区间内部的逗号
    const rawTokens = rangeStr
        .split(/\s*&\s*/)
        .map((s) => s.trim())
        .filter(Boolean)

    const tokenMatchers = rawTokens.map((token) => createTokenMatcher(token))

    return (score) => {
        if (!isFiniteNumber(score)) return false
        for (let i = 0; i < tokenMatchers.length; i++) {
            try {
                if (tokenMatchers[i](score)) return true
            } catch (_) {
                // 单个 token 解析失败则视为不匹配，不中断整体判断
            }
        }
        return false
    }
}

/**
 * 根据 decisionTable 和分值查找匹配的决策结果 code
 * @param {Array<{levelRange:string, code:string, name?:string}>} decisionTable
 * @param {number|string} rawScore
 * @returns {string|undefined}
 */
export function findDecisionCodeByScore(decisionTable = [], rawScore) {
    if (!Array.isArray(decisionTable) || decisionTable.length === 0) return undefined
    const score = typeof rawScore === 'number' ? rawScore : parseFloat(rawScore)
    if (!isFiniteNumber(score)) return undefined

    for (let i = 0; i < decisionTable.length; i++) {
        const { levelIntervals, levelRange = '', code } = decisionTable[i] || {}
        // 优先使用后端已解析好的 levelIntervals
        if (Array.isArray(levelIntervals) && levelIntervals.length > 0) {
            const hit = levelIntervals.some((interval) => matchInterval(interval, score))
            if (hit) return code
        } else {
            // 回退到解析 levelRange 字符串
            const matcher = buildLevelRangeMatcher(levelRange)
            if (matcher(score)) {
                return code
            }
        }
    }
    return undefined
}

// ---------------- 内部方法 ----------------

function isFiniteNumber(n) {
    return typeof n === 'number' && Number.isFinite(n)
}

/**
 * 使用后端提供的单个区间对象进行匹配
 * interval: { left: number|null, leftOpenInterval: boolean, right: number|null, rightOpenInterval: boolean }
 */
function matchInterval(interval, score) {
    if (!interval) return false
    const hasLeft = typeof interval.left === 'number'
    const hasRight = typeof interval.right === 'number'

    let leftOk = true
    let rightOk = true
    if (hasLeft) {
        leftOk = interval.leftOpenInterval ? score > interval.left : score >= interval.left
    }
    if (hasRight) {
        rightOk = interval.rightOpenInterval ? score < interval.right : score <= interval.right
    }
    return leftOk && rightOk
}

function createTokenMatcher(token) {
    // 精确值
    if (/^[+-]?(?:\d+\.?\d*|\d*\.?\d+)$/.test(token)) {
        const exact = parseFloat(token)
        return (score) => score === exact
    }

    // 区间，如 [a,b), (a,b], (a,+), (-,b], [a,b]
    // 允许空格
    const m = token.match(/^\s*([\[(])\s*([^,]+)\s*,\s*([^\])\)]+|[+-])\s*([\])])\s*$/)
    if (m) {
        // 由于正则分组复杂，改为更明确的解析方式
    }

    // 更稳健的手动解析
    const leftBracket = token.trim().charAt(0)
    const rightBracket = token.trim().charAt(token.trim().length - 1)
    const isLeftInclusive = leftBracket === '['
    const isRightInclusive = rightBracket === ']'

    if (!['[', '('].includes(leftBracket) || ![']', ')'].includes(rightBracket)) {
        // 既不是精确值也不是标准区间，视为不匹配
        return () => false
    }

    const inner = token.trim().slice(1, -1)
    const parts = inner.split(',')
    if (parts.length !== 2) {
        return () => false
    }
    const leftRaw = parts[0].trim()
    const rightRaw = parts[1].trim()

    const leftBound = leftRaw === '-' ? -Infinity : parseFloat(leftRaw)
    const rightBound = rightRaw === '+' ? Infinity : parseFloat(rightRaw)

    const hasValidLeft = leftRaw === '-' || isFiniteNumber(leftBound)
    const hasValidRight = rightRaw === '+' || isFiniteNumber(rightBound)
    if (!hasValidLeft || !hasValidRight) {
        return () => false
    }

    return (score) => {
        if (!isFiniteNumber(score)) return false
        let leftOk = true
        let rightOk = true
        if (leftBound !== -Infinity) {
            leftOk = isLeftInclusive ? score >= leftBound : score > leftBound
        }
        if (rightBound !== Infinity) {
            rightOk = isRightInclusive ? score <= rightBound : score < rightBound
        }
        return leftOk && rightOk
    }
}


