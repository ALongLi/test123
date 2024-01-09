import * as echarts from 'echarts';
import {randomNum} from '@/utils'

let associatedArr:Array<AssociatedReleaseTars>=[]
enum color{skyblue,red,brown,yellow}
function  renderToolTip(){
	const result=associatedArr.map((item,index)=>{
		const title=`发布单:${item.releaseTarNo}, 旁路时间:${item.verifyStartTime}至${item.verifyEndTime }, CP点:${item.epNos.join(',')}<br/>`
		return title
	})
	return `<div style="width:400px;word-break: break-all;white-space: initial;">${result.join('')}</div>`
}
function renderSeries(){
	let series=[]
	//currentTar为当前发布单
	const currentTar=associatedArr[0]
	//如果关联发布单结束时间点大于当前发布单，为防止时间轴超长，用当前发布单的结束时间
	const getEndTime=(item,index)=>{
		if(index==0){return item.verifyEndTime}
		if(new Date(item.verifyEndTime).getTime()>new Date(currentTar.verifyEndTime).getTime()){
			return currentTar.verifyEndTime
		}
		return item.verifyEndTime
	}
	const getStartTime=(item,index)=>{
		if(index==0){return item.verifyStartTime}
		if(new Date(item.verifyStartTime).getTime()<new Date(currentTar.verifyStartTime).getTime()){
			return currentTar.verifyStartTime
		}
		return item.verifyStartTime
	}
	associatedArr.forEach((item,index)=>{
		const endTime={
			name: item.releaseTarNo,
			type: "bar",
			stack: item.releaseTarNo,
			label: {
				normal: {
					show: true,
					color: "#000",
					position: "right",
					formatter: function (params) {
						return params.seriesName
					}
				}
			},
			itemStyle: {
				normal: {
					color:index==0?'green':color[randomNum(4)],  //当前发布单用green绿色
					borderColor: "#fff",
					borderWidth: 2
				}
			},
			zlevel: -1,
			data: [
				getEndTime(item,index) 
			]
		}
		const startTime={
			name: item.releaseTarNo,
			type: "bar",
			stack: item.releaseTarNo,
			itemStyle: {
				normal: {
					color: "white",
				}
			},
			zlevel: -1,
			z: 3,
			data: [
				getStartTime(item,index)
			]
		}

		series.push(endTime)
		series.push(startTime)
	})
	return series
}
interface AssociatedReleaseTars {
	epNos:Array<string>,
	releaseTarNo:string,
	verifyEndTime:string,
	verifyStartTime :string
}
function renderGanntView(id:string,associated:Array<AssociatedReleaseTars>){
	associatedArr=associated
	const currentTarNo=associated[0].releaseTarNo
	var option = {
		backgroundColor: "#fff",
		title: {
			text: `${currentTarNo}相关联发布单情况`,
			left:"center"
		},
		xAxis: {
			type: "time",
			axisLabel: {
				show: true,
				interval: 0
			},
			splitLine:{
				show:true
			}
		},
		grid: {
			containLabel: true,
			show: true,
			right: 130,
			left: 0,
			bottom: 40,
			top: 50
		},
		yAxis: {
			data: [currentTarNo]
		},
		tooltip: {
			trigger: "axis",
			formatter: function (params,ticket) {
				 var res =renderToolTip()
				return  res;
			},
			position: function (pos, params, el, elRect, size) {
			  // 鼠标在左侧时 tooltip 显示到右侧，鼠标在右侧时 tooltip 显示到左侧。
			  var obj = {top: 60};
			  obj[['left', 'right'][+(pos[0] < size.viewSize[0] / 2)]] = 5;
			  return obj;
			  },
		},
		series:renderSeries()
	}
	var dom = document.getElementById(id);
	var myChart = echarts.init(dom);
	myChart.setOption(option)
}

export {
	renderGanntView
}

