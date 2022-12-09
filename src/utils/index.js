export {
  uniqueArr,
  formatArrToObj,
  randomNum,
  getSSOKey,
  getAuthDomainKey,
  getThousandNum,
  // disabledDate,
  getEnumMap,
  getEnumList,
  riskPublishTypeKey,
  // codeToVal,
  // ridUrlParam,
  filterMenuRoutes,
  checkQualifiedCp,
  deepClone,
} from './common'
export { getEnv } from './env'

export const platformEnum = {
  SC: 'sc',
  JD:'jd'
}
export const platform = import.meta.env.VITE_APP_PLATFORM

// export { getStroage, setStroage } from './localstroage'
