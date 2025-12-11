/*
 * @Author: binbinyu
 * @Date: 2025-07-17 17:13:27
 * @LastEditors: binbinyu
 * @LastEditTime: 2025-09-18 11:49:00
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
  // 修复条件表达式前的多余换行和空格
  .replace(/\*\*[\s\n]*/g, (match, offset, full) => {
    const lineStart = full.lastIndexOf('\n', offset - 1) + 1;
    const segment = full.slice(lineStart, offset);
    if (segment.includes('//')) {
      return match; // 注释行：保留换行与空白
    }
    return '**';
  })
  // 调整条件间的连接符格式（不再因 || 换行）
  .replaceAll(/\|\|\s*\*\*/g, ' || **')
  // 超过5个*后如果后面还有非空白字符，强制与后续文字换行（保留已有换行）；但若在 // 注释行则不换行
  .replace(/(\*{10,})[ \t]*(?=\S)/g, (match, stars, offset, full) => {
    const lineStart = full.lastIndexOf('\n', offset - 1) + 1;
    const segment = full.slice(lineStart, offset);
    if (segment.includes('//')) {
      return match; // 注释行内保持一行
    }
    return stars + '\n';
  })
  // 修复第一行的多余空格
  .replace(/(jbx_income_base)\s+>=/g, '$1 >=');
  return val
}
