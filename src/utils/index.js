export {
  uniqueArr,
  formatArrToObj,
  randomNum,
  getSSOKey,
  getAuthDomainKey,
  getThousandNum,
  getEnumMap,
  getEnumList,
  riskPublishTypeKey,
  filterMenuRoutes,
  checkQualifiedCp,
  deepClone,
} from './common'
export { getEnv } from './env'

export const platformEnum = {
  SC: 'sc',
  JD: 'jd',
}
export const platform = import.meta.env.VITE_APP_PLATFORM
