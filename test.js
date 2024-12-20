var App = function App(props) {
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
}

// export default App
// export {
//   App
// }

//ReactDOM.render(<App  id="1" />, document.getElementById('root'))
