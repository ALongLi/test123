import { get, post } from '@/services/request'

function add(tags,value){
    return post({
        url: 'clogging/prometheus',
        data:{
          tags:{
            ...tags,
            customAppId:"100040417"
          },
          value
        }
      })
}

export {
  add
}