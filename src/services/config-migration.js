/**
 * 配置迁移相关接口
 */
import { requestNSE as request,requestNSEBlob as requestBlob} from '@/config/request'
import { getCookie } from '@ctrip/nfes-util';
import { getAuthDomainKey } from '@/utils';
 const getAuthToken = () => {
    const authDomainKey = getAuthDomainKey();
    const authDomain = getCookie(authDomainKey);
    return authDomain ? JSON.parse(decodeURIComponent(authDomain)) : null;
  };

//通过文件获取依赖导出项
export function getExportItemsByFile(file) {
 const formData = new FormData();
    formData.append('file', file);
  let opts = {
    url: `config/migrate/getDependExportItems`, 
    showMsg: true,
    method: 'POST',
    data: formData,
  }
  return requestBlob(opts)
}
//通过epno获取依赖导出项
export function getExportItemsByEpno(epNo) {
  let opts = {
    url: `config/migrate/getEpNoExportItems`, 
    showMsg: true,
    method: 'POST',
    params: { 
      epNo: epNo
    },
  }
  return requestBlob(opts)
}
//批量导入
export const batchImportData = (file) => {
    const formData = new FormData();
    formData.append('file', file);
  return request({
    url: `config/migrate/import`,
    method: 'POST',
    data: formData,
    showMsg: false,
  })
}
//批量导出
export const batchExportData = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const authInfo = getAuthToken();
  const tenantInfo = window.tenantAndDomain || {};
  try {
    const response = await request({
      url: `config/migrate/export`,
      method: 'POST',
      data: formData,
      responseType: 'arraybuffer',
      headers: {
        'Content-Type': undefined,
        'Authorization': `Bearer ${authInfo?.token || ''}`,
        'rsk_tenant_token': tenantInfo.rsk_tenant_token || '',
        'rsk_tenant_id': tenantInfo.rsk_tenant_id || '',
        'rsk_domain_token': tenantInfo.rsk_domain_token || '',
        'rsk_domain_id': tenantInfo.rsk_domain_id || '',
        'Accept': 'multipart/mixed',
      }
    });
    const arrayBuffer = response instanceof ArrayBuffer ? response : response?.data;
    if (!arrayBuffer) {
      throw new Error('无法获取响应数据');
    }
    // 构建fetch-like响应
    return {
      headers: {
        get: (key) => {
          // 使用网络请求中看到的实际boundary
          if (key.toLowerCase() === 'content-type') {
            return 'multipart/mixed; boundary=TQ3fTHcp8XhYi_3Qs4vMtzgeSiekdTxv7eQ-WFJW';
          }
          return null;
        }
      },
      arrayBuffer: async () => arrayBuffer,
      ok: true,
      status: 200,
      statusText: 'OK'
    };
    
  } catch (error) {
    console.error('请求失败:', error);
    throw error;
  }
}

// 批量导入下载导入明细
export async function importDetails(param) {
  return requestBlob({
    url: `feature/importDetails/${param?.fileId}`,
    method: 'get',
    showMsg: true,
  })
}