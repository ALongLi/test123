/*
 * @Author: ziqian.wang
 * @Date: 2021/3/26
 * @LastEditTime: 2022-09-29
 * @LastEditors:Zhenwang Yang
 * @Description: 迁移到京东云部署
 */
import { Space, Button, Tag, Popover } from 'antd'
import { getThousandNum, platformEnum, platform } from '@/utils'
import { Link } from 'react-router-dom'
import { isCanOption } from '@/components/AuthWrapper'
import { useDispatch, useSelector } from 'react-redux'
import AuthWrapper from '@/components/AuthWrapper'
export const eventPointListColumns = (env, basicConfigEditRule, roles) => {
  console.log('roles--', roles, basicConfigEditRule)

  const baseColumns = [
    // {
    //   title: '业务线',
    //   dataIndex: 'biz',
    //   width: 100,
    //   sorter: (a, b) => a.bizNo.localeCompare(b.bizNo, 'zh-CN'),
    //   render: (biz) => <span className="wbba maw400">{biz?.bizNo + ' - ' + biz?.bizName}</span>,
    // },
    {
      title: '接入点',
      dataIndex: 'epNo',
      width: 100,
      sorter: (a, b) => a.epNo > b.epNo,
      render: (epNo, record) => (
        <span className="break-all max-h400">{epNo + '-' + record.epName}</span>
      ),
    },
    // {
    //   title: '引擎分组',
    //   dataIndex: 'engineRouteList',
    //   width: 80,
    //   sorter: (a, b) => a.engineRouteList[1].localeCompare(b.engineRouteList[1], 'zh-CN'),
    //   render: (engineRouteList, record) => (
    //     <Button
    //       type="primary"
    //       size="small"
    //       block
    //       target="_blank"
    //       href={`${url}/editEngineRoute/${record.epNo}`}>
    //       {engineRouteList[1]}
    //     </Button>
    //   ),
    // },
    // {
    //   title: '策略类型',
    //   dataIndex: 'forbiddenOldRule',
    //   width: 60,
    //   sorter: (a, b) => a.forbiddenOldRule,
    //   render: (forbiddenOldRule) => (
    //     <span className="wbba maw400">{forbiddenOldRule ? '消金策略流' : '反欺诈策略'}</span>
    //   ),
    // },
    // {
    //   title: '依赖规则',
    //   dataIndex: 'ruleDeps',
    //   width: 60,
    //   render: (ruleDeps) => <span className="wbba maw400">{ruleDeps ? 'Y' : ''}</span>,
    // },
    // {
    //   title: '记录日志',
    //   dataIndex: 'traceLogStatus',
    //   width: 60,
    //   sorter: (a, b) => a.traceLogStatus,
    //   render: (traceLogStatus) => (
    //     <span className="wbba maw400">{traceLogStatus != 6 ? 'Y' : ''}</span>
    //   ),
    // },
  ]
  // if (isCanOption(roles, ['B00000135'])) {
  //   baseColumns.push({
  //     title: '标准化（C端）',
  //     dataIndex: 'normalizeCRule',
  //     width: 80,
  //     render: (normalizeCRule, record) => {
  //       // console.log(normalizeCRule, record)
  //       // let normalizeConfig = normalizeCRule && normalizeCRule.ruleEnabled ? 'primary' : 'default'
  //       // let postConfig = record.postCRule && record.postCRule.ruleEnabled ? 'primary' : 'default'
  //       let normalizeConfig = record?.hasEnableNormalizeCRule ? 'primary' : 'default'
  //       let postConfig = record?.hasEnablePostProcessingCRule ? 'primary' : 'default'
  //       return (
  //         <>
  //           <Link to={`/basicconfig/editNormalizeRule?epNo=${record.epNo}&target=CTRIP`}>
  //             <Button
  //               type={normalizeConfig}
  //               className="mb5"
  //               size="small"
  //               block
  //               // target="_blank"
  //               // href={`${url}/editNormalizeRule/${record.epNo}?target=CTRIP`}
  //             >
  //               标准化
  //             </Button>
  //           </Link>
  //           <br />
  //           <Link to={`/basicconfig/editNormalizeRule?epNo=${record.epNo}&target=CTRIP&type=POST`}>
  //             <Button
  //               type={postConfig}
  //               size="small"
  //               block
  //               // target="_blank"
  //               // href={`${url}/editNormalizeRule/${record.epNo}?target=CTRIP&type=POST`}
  //             >
  //               后处理
  //             </Button>
  //           </Link>
  //         </>
  //       )
  //     },
  //   })
  // }
  // if (platformEnum.NSE == platform && isCanOption(roles, ['B00000135'])) {
  //   baseColumns.push({
  //     title: '标准化（Q端）',
  //     dataIndex: 'normalizeQRule',
  //     width: 80,
  //     render: (normalizeQRule, record) => {
  //       // let normalizeConfig = normalizeQRule && normalizeQRule.ruleEnabled ? 'primary' : 'default'
  //       // let postConfig = record.postQRule && record.postQRule.ruleEnabled ? 'primary' : 'default'
  //       let normalizeConfig = record?.hasEnableNormalizeQRule ? 'primary' : 'default'
  //       let postConfig = record?.hasEnablePostProcessingQRule ? 'primary' : 'default'
  //       return (
  //         <>
  //           <Link to={`/basicconfig/editNormalizeRule?epNo=${record.epNo}&target=QUNAR`}>
  //             <Button
  //               type={normalizeConfig}
  //               className="mb5"
  //               size="small"
  //               block
  //               // target="_blank"
  //               // href={`/eventpoint/editNormalizeRule?epNo=${record.epNo}&target=QUNAR`}
  //             >
  //               标准化
  //             </Button>
  //           </Link>
  //           <br />
  //           <Link to={`/basicconfig/editNormalizeRule?epNo=${record.epNo}&target=QUNAR&type=POST`}>
  //             <Button
  //               type={postConfig}
  //               size="small"
  //               block
  //               // target="_blank"
  //               // href={`${url}/editNormalizeRule/${record.epNo}?target=QUNAR&type=POST`}
  //             >
  //               后处理
  //             </Button>
  //           </Link>
  //         </>
  //       )
  //     },
  //   })
  // }

  const extCol = [
    {
      title: '状态',
      dataIndex: 'enabled',
      width: 40,
      render: (enabled, reocrd) => (
        <Tag color={enabled ? 'geekblue' : 'volcano'} key={`${reocrd.epNo}-enabled`}>
          {enabled ? '启用' : '禁用'}
        </Tag>
      ),
    },
    // {
    //   title: '7日请求量',
    //   dataIndex: 'qps',
    //   width: 90,
    //   sorter: (a, b) => {
    //     const aQps = a.qps === undefined ? -1 : a.qps
    //     const bQps = b.qps === undefined ? -1 : b.qps
    //     return aQps - bQps
    //   },
    //   render: (qps) => (
    //     <span className="wbba maw400">{qps != undefined ? getThousandNum(qps) : ''}</span>
    //   ),
    // },

    {
      title: '所属风险域',
      dataIndex: 'riskDomains',
      width: 80,
      render: (riskDomains) => {
        if (riskDomains?.length < 3) {
          return (
            <>
              <p>{riskDomains[0]}</p>
              <p>{riskDomains[1]}</p>
            </>
          )
        } else {
          const content = (
            <div>
              {riskDomains.map((item, index) => (
                <p key={`team_${index}`}>{item}</p>
              ))}
            </div>
          )

          return (
            <Popover content={content} title="所属风险域">
              <p>{riskDomains[0]}</p>
              <p>{riskDomains[1]}</p>
            </Popover>
          )
        }

        // (
        //   <span className='wbba maw400'>TODO</span>
        // )
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      fixed: 'right',
      align: 'left',
      render: (record) => (
        <div className="w40">
          {basicConfigEditRule && (
            <Space>
              <AuthWrapper key="more" auth={['B00000142']}>
                <Link to={`/basicconfig/detail?type=edit&epNo=${record.epNo}`}>
                  <Button
                    type="primary"
                    className="bg-#F1C40F border-#F1C40F mr0"
                    size="small"
                    // href={`/basicconfig/eventpoint/detail?type=edit&epNo=${record.epNo}`}
                  >
                    修改
                  </Button>
                </Link>
              </AuthWrapper>
              <AuthWrapper key="more" auth={['B00000141']}>
                <Link to={`/basicconfig/eventpoint/more?epNo=${record.epNo}`}>
                  <Button
                    type="primary"
                    className="bg-#F1C40F border-#F1C40F mr0"
                    size="small"
                    // href={`/basicconfig/eventpoint/more?epNo=${record.epNo}`}
                  >
                    更多
                  </Button>
                </Link>
              </AuthWrapper>
              {record.enabled == true && (
                <AuthWrapper key="more" auth={['B00000250']}>
                  <Button type="danger" size="small">
                    <a className="lookrow" name="delete">
                      禁用
                    </a>
                  </Button>
                </AuthWrapper>
              )}
            </Space>
          )}
        </div>
      ),
    },
  ]

  // if (isCanOption(roles, ['B00000138'])) {
  //   extCol.push({
  //     title: '超时阈值',
  //     dataIndex: 'clientRouteRule',
  //     width: 80,
  //     render: (clientRouteRule, record) => {
  //       let existTimeout = clientRouteRule && clientRouteRule.timeout
  //       if (!record.clientRouteRuleEnabled) {
  //         return (
  //           <Button
  //             size="small"
  //             block
  //             target="_blank"
  //             // href={`${url}/editClientRouteRule/${record.epNo}`}
  //           >
  //             异步
  //           </Button>
  //         )
  //       } else {
  //         return (
  //           <Button
  //             type="primary"
  //             size="small"
  //             block
  //             target="_blank"
  //             // href={`${url}/editClientRouteRule/${record.epNo}`}
  //           >
  //             {clientRouteRule && clientRouteRule.channel === 'REST' ? '正式' : '观察'}
  //             {clientRouteRule && clientRouteRule.timeout != undefined
  //               ? `[${clientRouteRule.timeout}ms]`
  //               : ''}
  //           </Button>
  //         )
  //       }
  //     },
  //   })
  // }

  // if (isCanOption(roles, ['B00000139'])) {
  //   extCol.push({
  //     title: '拦截原因',
  //     dataIndex: 'clientRouteRule',
  //     width: 80,
  //     render: (clientRouteRule, record) => {
  //       let isIntercepted = clientRouteRule && clientRouteRule.returnRiskMessage
  //       return (
  //         <Button
  //           type={isIntercepted ? 'danger' : 'default'}
  //           size="small"
  //           block
  //           target="_blank"
  //           // href={`${url}/editClientRouteRule/${record.epNo}`}
  //         >
  //           {isIntercepted ? 'Y' : 'N'}
  //         </Button>
  //       )
  //     },
  //   })
  // }

  // if (isCanOption(roles, ['B00000140'])) {
  //   extCol.push({
  //     title: '缓存配置',
  //     dataIndex: 'clientRouteRule',
  //     width: 80,
  //     render: (clientRouteRule, record) => {
  //       let isCache = clientRouteRule && clientRouteRule.cacheEnable
  //       return (
  //         <Button
  //           type={isCache ? 'danger' : 'default'}
  //           size="small"
  //           block
  //           target="_blank"
  //           // href={`${url}/cache/${record.epNo}`}
  //         >
  //           {isCache ? '缓存开启' : '缓存停用'}
  //         </Button>
  //       )
  //     },
  //   })
  // }
  const epColumns = [...baseColumns, ...extCol]

  const functionDisableTable = [
    {
      label: '禁用DataProxy',
      value: 'forbiddenDataProxy',
      key: 'forbiddenDataProxy',
    },
    {
      label: '禁用预处理',
      value: 'forbiddenPreRule',
      key: 'forbiddenPreRule',
    },
    {
      label: '禁用征信',
      value: 'forbiddenCreditIndex',
      key: 'forbiddenCreditIndex',
      defaultChecked: true,
    },
    {
      label: '禁用加解密',
      value: 'forbiddenDES',
      key: 'forbiddenDES',
      defaultChecked: true,
    },
    {
      label: '禁用FactProperty',
      value: 'forbiddenFactProperty',
      key: 'forbiddenFactProperty',
      defaultChecked: true,
    },
    {
      label: '禁用maxx推送',
      value: 'forbiddenVariablesPublisher',
      key: 'forbiddenVariablesPublisher',
      defaultChecked: true,
    },
  ]

  const eventPointDeleteInfoTable = [
    {
      title: '规则类型',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '规则编号',
      dataIndex: 'ruleNos',
      key: 'ruleNos',
      render: (ruleNos) => ruleNos.join(', '),
    },
  ]

  return {
    epColumns,
    functionDisableTable,
    eventPointDeleteInfoTable,
  }
}
