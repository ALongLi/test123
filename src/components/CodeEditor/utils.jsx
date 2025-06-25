import { js_beautify } from 'js-beautify'

export default function beautify(code) {
  console.log('code---',code)
  let val = js_beautify(code, {
    e4x: false,
    operator_linebreak: "after",
    break_before_operators: ["||", "&&"],  // 禁止在 ||/&& 前换行
    wrap_line_length: 1000
  })
  console.log('beautifyval',val)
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
  .replaceAll(/\*\*[\s\n]*/g, '**')
  // 调整条件间的连接符格式（换行+13空格）
  .replaceAll(/\|\|\s*\*\*/g, ' ||\n     **')
  // 修复第一行的多余空格
  .replace(/(jbx_income_base)\s+>=/g, '$1 >=');
  return val
}
