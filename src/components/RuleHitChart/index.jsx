import React, { useEffect, useRef } from 'react'
import { Chart } from '@antv/g2'
import { rotate } from '@antv/x6/lib/util/dom/transform';


const RuleHitChart = ({ data }) => {
    const containerRef = useRef(null);
    const chartRef = useRef(null);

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


    console.log("🚀 ~ RuleHitChart ~ convertData(data):", convertData(data))

    useEffect(() => {
        if (!data || !containerRef.current) return;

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
            .data(convertData(data))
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
                tickCount: data.xaxis?.length || 30, // 设置X轴刻度数量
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
            .title(data.title || '规则命中历史')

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
    }, [data])

    return <div ref={containerRef} style={{ width: '100%', height: 400 }} />
};

export default RuleHitChart
