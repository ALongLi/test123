;(function (global, factory) {
  if (typeof define === 'function' && define.amd) {
    define(['exports'], factory)
  } else if (typeof exports !== 'undefined') {
    factory(exports)
    debugger
  } else {
    var mod = {
      exports: {},
    }
    factory(mod.exports)
    global.repl = mod.exports
  }
})(
  typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : this,
  function (_exports) {
    'use strict'

    _exports.__esModule = true
    _exports['default'] = _exports.App = void 0
    // class App extends React.Component {
    //        state = {
    //          date: null,
    //        }
    //        handleChange = (date) => {
    //          antd.message.info(`您选择的日期是: ${date ? date.format('YYYY-MM-DD') : '未选择'}`)
    //          this.setState({ date })
    //        }
    //        render() {
    //          const { date } = this.state
    //          return (
    //            <antd.ConfigProvider>
    //              <div style={{ width: 400, margin: '100px auto' }}>
    //                <antd.DatePicker onChange={this.handleChange} />
    //                <div style={{ marginTop: 20 }}>
    //                  当前日期：{date ? date.format('YYYY-MM-DD') : '未选择'}
    //                </div>
    //              </div>
    //            </antd.ConfigProvider>
    //          )
    //        }
    //      }

    var App = (_exports.App = function App() {
      var _React$useState = React.useState(null),
        date = _React$useState[0],
        setDate = _React$useState[1]
      var handleChanges = function handleChanges(date) {
        debugger
        antd.message.info(
          '\u60A8\u9009\u62E9\u7684\u65E5d\u671F\u662F: ' +
            (date ? date.format('YYYY-MM-DD') : '未选择')
        )
        setDate(date)
      }
      return /*#__PURE__*/ React.createElement(
        antd.ConfigProvider,
        null,
        /*#__PURE__*/ React.createElement(
          'div',
          {
            style: {
              width: 400,
              margin: '100px auto',
            },
          },
          /*#__PURE__*/ React.createElement(antd.DatePicker, {
            onChange: handleChange,
          }),
          /*#__PURE__*/ React.createElement(
            'div',
            {
              style: {
                marginTop: 20,
              },
            },
            '\u5F53\u524D\u65E5\u671F\uFF1A',
            date ? date.format('YYYY-MM-DD') : '未选择'
          )
        )
      )
    })
    debugger
    var _default = (_exports['default'] = App) // ReactDOM.render(<App />, document.getElementById('root'))
  }
)
