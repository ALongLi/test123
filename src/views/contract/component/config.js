export const contractType = {
  'Boolean': 'Boolean',
  'List<Boolean>': 'List<Boolean>',
  'Integer': 'Integer',
  'List<Integer>': 'List<Integer>',
  'Float': 'Float',
  'List<Float>': 'List<Float>',
  'String': 'String',
  'List<String>': 'List<String>',
  'Map': 'Map',
  'List<Map>': 'List<Map>',
}

const data = [
  {
    value: 'abc123332',
    title: '测试abc123332',
    path: 'test888.abc123332',
    children: [
      {
        value: 'a1',
        title: '测试a1',
        path: 'abc123332.aq',
        children: [
          {
            value: 'a1-1',
            title: '测试a1-1',
            path: 'aq.aq-1',
            rootPath:"abc123332>a1>"
          },
        ],
      },
      {
        value: 'bbb',
        title: '测试bbb',
        path: 'bbb',
      },
    ],
  },
  {
    value: 'xxx',
    title: '测试xxx',
    path: 'xxx',
  },
]
export function getField(val) {
  let tmp = []
  const loopField = (dataSource, parent,index) => {
    // return dataSource.map((item) => {
    //   if (item.children?.length > 0) {
    //     const newChild = loopField(item.children)
    //     if (newChild?.length > 0) {
    //       return {
    //         ...item,
    //         children: newChild,
    //       }
    //     }
    //   } else {
    //     if (item.configNo.indexOf(val) > -1) {
    //       return {
    //         value: item.configNo,
    //         title: item.name,
    //       }
    //     }
    //   }
    // })
    for (let i = 0; i < dataSource.length; i++) {
       const item = dataSource[i]
      if (item.children?.length > 0) {
          loopField(item.children, item,i)
      } else {
        if(parent?.children){
            parent.children[i]=item.value.indexOf(val)>-1?item:undefined
            return 
        }
        if(item.value.indexOf(val)<0){
            dataSource[i]=undefined
        }
      }
    }

    // dataSource.filter((item)=>{
    //     if(item.children?.length>0){
    //         loopField(item.children,item)
    //     }else{
    //         return parent.filter((childItem)=>{
    //             return childItem.value.indexOf(value)>-1
    //         })
    //     }
    // })
  }
  //loopField(data)
  return data
}
