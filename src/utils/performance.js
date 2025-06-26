// 获取 FCP
const getFCP = (callback) => {
    if (window.PerformanceObserver) {
      const observer = new PerformanceObserver(list => {
        for (const entry of list.getEntriesByName('first-contentful-paint')) {
          console.log('FCP:', entry.startTime);
          callback && callback(entry.startTime)
          observer.disconnect(); // 只记录一次
        }
      });
      observer.observe({ type: 'paint', buffered: true });
    }
  };
  
  // 获取 LCP（持续监听直到页面卸载）
  const getLCP = (callback) => {
    if (window.PerformanceObserver) {
      let lcpValue = 0;
      const observer = new PerformanceObserver(list => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1]; // 取最新值
        lcpValue = lastEntry.renderTime || lastEntry.loadTime;
      });
      observer.observe({ type: 'largest-contentful-paint', buffered: true });
  
      // 页面卸载前上报最终 LCP
      //1.0 放到了beforeunload中，关闭时候才触发，发现请求发不出去
    //   window.addEventListener('beforeunload', () => {
    //     console.log('Final LCP:', lcpValue);
    //     callback && callback(lcpValue)
    //   });
      
      //2.0放到settimeout，取3秒后最大的值
      const st=setTimeout(()=>{
        callback && callback(lcpValue)
      },3000)
      window.addEventListener('beforeunload', () => {
        //关闭时清掉timeout
         clearTimeout(st)
      });
      return st
    }
  };

  export {
    getFCP,
    getLCP
  }