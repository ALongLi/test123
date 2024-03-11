import { setAndOr } from '@/store/stateSlice/commonSlice'
import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'

export default function AndOrSwitch({ value, onChange, onSwitchChange, ...rest }) {
  const andOr = useSelector(({ common }) => common?.andOr || 'and')

  const dispatch = useDispatch()
  debugger
  useEffect(() => {
    console.log('value', value)

    dispatch(setAndOr(value))
  }, [value])
  return (
    <>
      <div
        className={value === 'and' ? 'share-option active' : 'share-option'}
        value="and"
        title="and"
        onClick={() => {
          //   setAndOrValue('and')
          //   value.logical = 'and'
          //   JSON.stringify(value)
          //   JSON.parse(JSON.stringify(value))
          dispatch(setAndOr('and'))
          onChange('and')
          onSwitchChange('and')

          //   action.setCurrentRowData({
          //     logical: 'and',
          //   })
        }}>
        且
      </div>
      <div
        className={value === 'or' ? 'share-option active' : 'share-option'}
        value="or"
        title="or"
        onClick={() => {
          //   setAndOrValue('or')
          dispatch(setAndOr('or'))
          onChange('or')
          onSwitchChange('or')
          //   action.setCurrentRowData({
          //     logical: 'or',
          //   })
        }}>
        或
      </div>
    </>
  )
}
