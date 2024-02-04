import { js_beautify } from 'js-beautify'

export default function beautify(code) {
  let val = js_beautify(code, {
    e4x: false,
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
  return val
}
