
import React, { lazy, Suspense } from 'react'
import Loading from '@/components/Loading'
import { Spin } from 'antd'
import ErrorBoundary from '@/components/ErrorBoundary'
export const lazyLoad = (path) => {
    const Component = lazy(path)
    return (
      <Suspense
        fallback={
          <>
            <Loading />
            <div className="inline-grid	 justify-items-center items-center	h-full w-full text-center">
              <Spin size="large"></Spin>
            </div>
          </>
        }>
        <ErrorBoundary>
          <Component />
        </ErrorBoundary>
      </Suspense>
    )
  }