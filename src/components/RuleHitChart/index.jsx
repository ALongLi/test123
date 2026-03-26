import React, { useEffect, useRef, useState } from 'react'
import { Chart } from '@antv/g2'
import { getRuleHitInfo as getFastRuleHitInfo } from '@/services/strategy-manage/rule-speed'
import { getRuleHitInfo as getDepthRuleHitInfo } from '@/services/strategy-manage/rule-depth'
import { getPushActionRuleHitInfo } from '@/services/strategy-manage/push-action'
import { Button, Select, Form } from 'antd'
import * as clogging from '@/utils/clogging'
import {PageNameEnum} from '@/config/pageName'

const RuleHitChart = ({ ruleNo, type }) => {
    const containerRef = useRef(null);
    const chartRef = useRef(null);
    const [ruleHiGraph, setRuleHiGraph] = useState({})
    const [groupMap, setGroupMap] = useState({})
    let getRuleHitInfo = null
    if(type === 'fast') {
        getRuleHitInfo = getFastRuleHitInfo
    } else if(type === 'depth') {
        getRuleHitInfo = getDepthRuleHitInfo
    } else if(type === 'pushAction') {
        getRuleHitInfo = getPushActionRuleHitInfo
    }
    //const getRuleHitInfo = type === 'fast' ? getFastRuleHitInfo : getDepthRuleHitInfo
    // 数据转换
    const convertData = (rawData = { xaxis: [], series: [] }) => {
        return rawData.series?.flatMap(series =>
            series.data?.map((value, index) => ({
                date: new Date(new Date(rawData.xaxis?.[index] || Date.now()).setHours(0, 0, 0, 0)),
                rule: series.name,
                value: value
            })) || []
        ) || [];
    };

    const handleSearch = async (values) => {
        try {
            const res = await getRuleHitInfo({
                ruleNo,
                groupMap: {
                    ...values,
                } // 携带表单参数
            })
            if (res.code === '0') {
                const { ruleGraph, groupMap } = res.body || {}
                setRuleHiGraph(ruleGraph)
                setGroupMap(groupMap)
            }
        } catch (error) {
            console.error('查询失败:', error)
            clogging.custom({
                type:"error",
                title:"规则命中请求接口时，失败",
                message:error.message,
              })
        }
    }

    useEffect(() => {
        handleSearch()
    }, [])


    useEffect(() => {
        if (!ruleHiGraph || !containerRef.current) return;

        // 销毁旧图表
        if (chartRef.current) {
            chartRef.current.destroy()
        }

        // 创建新图表
        const chart = new Chart({
            container: containerRef.current,
            autoFit: true
        });

        // 基础配置
        chart
            .data(convertData(ruleHiGraph))
            .encode('x', 'date')
            .encode('y', 'value')
            .encode('color', 'rule')
            .scale('x', {
                type: 'time',
                mask: 'YYYY-MM-DD', // 显式指定日期格式
                range: [0.05, 0.95] // 避免边缘裁剪
            })
            .scale('y', { nice: true })
            .axis('x', {
                tickCount: ruleHiGraph.xaxis?.length || 30, // 设置X轴刻度数量
                label: {
                    autoRotate: true, // 自动计算最佳旋转角度
                    style: {
                        textAlign: 'end',
                        textBaseline: 'middle'
                    }
                },
                title: false, // 禁用X轴标题
            })
            .axis('y', {
                title: false, // 禁用X轴标题
                labelFormatter: d => `${d}次`
            })
            .legend('color', { title: false })

        // 绘制图形
        chart.line()
            .encode('shape', 'smooth')
            .label({
                text: 'value',
                style: {
                    dx: -5,
                    dy: -20,
                },
            })
        chart.point().style('fill', 'white').tooltip(false);
        chart.render();
        chartRef.current = chart;

        return () => chart.destroy();
    }, [ruleHiGraph])

    return <>
        <Form
            layout="inline"
            style={{ maxWidth: 'none' }}
            onFinish={handleSearch}
        >
            <Form.Item label="场景" name="scene">
                <Select
                    placeholder="请选择场景"
                    options={groupMap.scene?.map(item => ({
                        label: item,
                        value: item
                    })) || []}
                    style={{ width: 300 }}
                    allowClear
                />
            </Form.Item>
            <Form.Item label="执行方式" name="factorName">
                <Select
                    placeholder="请选择执行方式"
                    options={groupMap.factorName?.map(item => ({
                        label: item === 'rule_sync_hit' ? '同步' : item === 'rule_async_hit' ? '异步' : item,
                        value: item
                    })) || []}
                    style={{ width: 200 }}
                    allowClear
                />
            </Form.Item>
            <Form.Item label={null}>
                <Button type="primary" htmlType="submit">
                    查询
                </Button>
            </Form.Item>
        </Form>
        <div ref={containerRef} style={{ width: '100%', height: 400 }} />
    </>

};

export default RuleHitChart
