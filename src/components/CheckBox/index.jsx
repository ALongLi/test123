import React from 'react'
import { Checkbox, Row, Col } from 'antd'

export const CheckBoxView = (props) => {
  if (props.options.length === 0) return <div></div>
  let options = []
  let span = props.span ? props.span : 4
  let cols = props.cols ? props.cols : 4

  for (let i = 0; i < props.options.length; i += cols) {
    options.push(props.options.slice(i, i + cols))
  }

  if (options && options.length > 0) {
    return (
      <div className={props.className || ''}>
        {options.map((option, index) => {
          return (
            <Row gutter={[25, 25]} key={index}>
              {option.map((item, i) => {
                return (
                  <Col span={span} key={i}>
                    <Checkbox
                      defaultChecked={item.defaultChecked}
                      onChange={(e) => {
                        props.onChange && props.onChange(e, item.value)
                      }}>
                      {item.label}
                    </Checkbox>
                  </Col>
                )
              })}
            </Row>
          )
        })}
      </div>
    )
  }
}
