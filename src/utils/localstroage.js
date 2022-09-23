export const getStroage=(key)=>{
    if(typeof window=='undefined') return null
    let obj=!!localStorage.getItem(key)?JSON.parse(localStorage.getItem(key)):null
    return obj
}

export const setStroage=(key,value)=>{
    if(typeof window=='undefined') return false
    localStorage.setItem(key,JSON.stringify(value))
    return true;

}