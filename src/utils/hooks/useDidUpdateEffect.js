import { useRef, useEffect } from 'react'
export function useUpdateEffect(fn, inputs) {
  const didMountRef = useRef(false)
  useEffect(() => {
    if (didMountRef.current) {
      fn()
    } else {
      didMountRef.current = true
    }
  }, inputs)
}
