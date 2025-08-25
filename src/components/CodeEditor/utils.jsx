/*
 * @Author: binbinyu
 * @Date: 2025-07-17 17:13:27
 * @LastEditors: binbinyu
 * @LastEditTime: 2025-08-25 20:11:40
 * @FilePath: \cloudweb\src\components\CodeEditor\utils.jsx
 * @Description: 
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved. 
 */
import { js_beautify } from 'js-beautify'

// CodeEditor编辑器正则匹配
export default function beautify(code) {
  let val = js_beautify(code, {
    e4x: false,
    operator_linebreak: "after",
   
  })
  val = val.replaceAll('# # ', '##')
  val = val.replaceAll('# #', '##')
  val =  val.replaceAll('@ @ ', '@@')
  val =  val.replaceAll('@ @', '@@')
  val =  val.replaceAll('** ', '**')
  val =  val.replaceAll(' < ', '<')
  val =  val.replaceAll(' > ', '> ')
  val =  val.replaceAll(' >', '> ')
  val =  val.replaceAll('> =', '>=')
  val =  val.replaceAll('>= ', ' >= ')
  val =  val.replaceAll('>= ', ' >= ')
  /*
  modify by hhwu: 
  Long abc = 123 L  这种需要替换成Long abc = 123L
  String LOANTERM6 = valueAsString(platRateMap, "LOANTERM6"); 这种不替换中间的空格
  */
   val =  val.replaceAll(/(\d+) (L|l)/g,'$1$2') 
 /*
  modify by binbinyu: 
  对于缩进和换行的处理
  */
  // val =  val.replaceAll(/\|\|\s*\n+\s*\*\*/g, '|| **')
  // val =  val.replaceAll(/\|\|\s*\n+\s*\*\*/g, '||\n**')       // 合并 || 和 ** 的换行
  // .replaceAll(/\*\*\s*\n+\s*(?=[a-zA-Z])/g, '\n**'); // 合并 ** 后的换行，保留行首
  val = val
  // 修复条件表达式前的多余换行和空格
  .replaceAll(/\*\*[ \t]*/g, '**')
  // 调整条件间的连接符格式（换行+空格）
  .replaceAll(/\|\|\s*(\*{6,})/g, ' ||\n     $1')
  .replaceAll(/\|\|\s*\*\*/g, ' ||\n     **')
  // 修复第一行的多余空格
  .replace(/(jbx_income_base)\s+>=/g, '$1 >=');
  return val
}
