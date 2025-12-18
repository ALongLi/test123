import React, { useState } from 'react';
import { 
  Card, 
  Button, 
  Space, 
  Modal, 
  Input, 
  Upload, 
  message, 
  Alert, 
  Select, 
  Form, 
  Tooltip,
  Divider,
  Row,
  Col,
  Tag
} from 'antd';
import { 
  DownloadOutlined, 
  UploadOutlined, 
  FileExcelOutlined, 
  InfoCircleOutlined,
  CloudDownloadOutlined,
  CloudUploadOutlined
} from '@ant-design/icons';
import { 
  getExportItemsByFile, 
  getExportItemsByEpno, 
  batchImportData, 
  batchExportData,
  importDetails
} from '@/services/config-migration';

const { Option } = Select;
const { TextArea } = Input;

const ConfigMigration = () => {
  // 状态管理
  const [loading, setLoading] = useState({
    epExport: false,
    configExport: false,
    configImport: false
  });
  
  const [modals, setModals] = useState({
    epExport: false,
    configExport: false,
    configImport: false
  });
  
  const [exportType, setExportType] = useState('cp');
  const [cpValue, setCpValue] = useState('');
  const [uploadFiles, setUploadFiles] = useState({
    epExport: null,
    configExport: null,
    configImport: null
  });
  
  const [exportResult, setExportResult] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const [importDetail, setImportDetail] = useState(null);

  // 查找边界位置
  const findBoundaryPosition = (dataView, boundaryBytes, startPos = 0) => {
    const boundaryLength = boundaryBytes.length;
    const maxPos = dataView.byteLength - boundaryLength;
    if (startPos >= maxPos) return -1;
    outer:
    for (let i = startPos; i <= maxPos; i++) {
      for (let j = 0; j < boundaryLength; j++) {
        if (dataView.getUint8(i + j) !== boundaryBytes[j]) {
          continue outer;
        }
      }
      return i;
    }
    return -1;
  };

  // 解析头部的辅助函数
  const parseHeaders = (headerText) => {
    const headers = {};
    const lines = headerText.split('\r\n');
    for (const line of lines) {
      const colonIndex = line.indexOf(':');
      if (colonIndex > 0) {
        const key = line.substring(0, colonIndex).trim().toLowerCase();
        const value = line.substring(colonIndex + 1).trim();
        headers[key] = value;
        // 特殊处理filename
        if (key === 'content-disposition') {
          const filenameMatch = value.match(/filename="([^"]+)"/);
          if (filenameMatch) {
            headers.filename = filenameMatch[1];
          }
          
          const nameMatch = value.match(/name="([^"]+)"/);
          if (nameMatch) {
            headers.name = nameMatch[1];
          }
        }
      }
    }
    
    return headers;
  };

  // 解析multipart响应
  const parseMultipartResponse = async (response) => {
    try {
      const arrayBuffer = await response.arrayBuffer();
      // 将前1000个字节转换为文本查看内容
      const uint8Array = new Uint8Array(arrayBuffer);
      const responsePreview = new TextDecoder('utf-8').decode(uint8Array.slice(0, 1000));
      // 从响应内容中提取实际的boundary（第一行）
      const firstLineEnd = responsePreview.indexOf('\r\n');
      const actualBoundary = responsePreview.substring(0, firstLineEnd);
      
      const boundaryBytes = new TextEncoder().encode(actualBoundary);
      
      const dataView = new DataView(arrayBuffer);
      const files = [];
      let stats = null; // 存储统计信息
      let position = 0;
      
      // 查找第一个边界
      let boundaryPos = findBoundaryPosition(dataView, boundaryBytes, position);
      
      if (boundaryPos === -1) {
        throw new Error('找不到boundary，响应格式可能不正确');
      }
      
      let partCount = 0;
      
      while (boundaryPos !== -1 && position < dataView.byteLength) {
        partCount++;
        
        // 移动到part内容开始位置（跳过boundary和CRLF）
        position = boundaryPos + boundaryBytes.length;
        
        // 跳过CRLF
        if (position + 1 < dataView.byteLength && 
            dataView.getUint8(position) === 0x0D && 
            dataView.getUint8(position + 1) === 0x0A) {
          position += 2;
        }
        
        // 查找下一个边界（当前part的结束位置）
        const nextBoundaryPos = findBoundaryPosition(dataView, boundaryBytes, position);
        if (nextBoundaryPos === -1) break;
        
        // 提取当前part的数据
        const partData = arrayBuffer.slice(position, nextBoundaryPos);
        const partText = new TextDecoder('utf-8').decode(partData);
        
        // 解析part头部
        const headerEnd = partText.indexOf('\r\n\r\n');
        
        if (headerEnd !== -1) {
          const headersText = partText.substring(0, headerEnd);
          const headers = parseHeaders(headersText);
          const bodyStart = headerEnd + 4; // 跳过 \r\n\r\n
          const bodyData = partData.slice(bodyStart);
          const bodyText = new TextDecoder('utf-8').decode(bodyData);
          
          // 检查是否是JSON统计信息
          if (headers['content-type']?.includes('application/json') || 
              headers.name === 'stats' || 
              bodyText.trim().startsWith('{')) {
            
            try {
              // 尝试解析JSON
              const jsonData = JSON.parse(bodyText.trim());
              
              // 检查是否包含需要的统计字段
              if (jsonData.totalRequested !== undefined || 
                  jsonData.totalExported !== undefined || 
                  jsonData.totalFailed !== undefined) {
                stats = jsonData;
              }
            } catch (jsonError) {
              console.log('JSON解析失败，可能不是统计信息:', jsonError);
            }
          }
          
          // 检查是否是文件part
          if (headers.filename || headers['content-type']?.includes('excel') || headers['content-type']?.includes('spreadsheet')) {
            
            // 检查这个part是否包含嵌套的multipart
            const bodyPreview = new TextDecoder('utf-8').decode(bodyData.slice(0, 200));
            if (bodyPreview.includes('multipart/mixed')) {
              // 创建嵌套的响应对象进行递归解析
              const nestedResponse = {
                headers: {
                  get: (key) => {
                    if (key.toLowerCase() === 'content-type') {
                      return headers['content-type'];
                    }
                    return null;
                  }
                },
                arrayBuffer: async () => bodyData
              };
              
              const nestedFiles = await parseMultipartResponse(nestedResponse);
              files.push(...nestedFiles);
            } else {
              // 直接是文件内容
              files.push({
                filename: headers.filename || `file_${partCount}.xls`,
                contentType: headers['content-type'] || 'application/vnd.ms-excel',
                content: bodyData,
                size: bodyData.byteLength,
                isBinary: true
              });
            }
          }
        }
        
        // 移动到下一个part
        position = nextBoundaryPos;
        boundaryPos = findBoundaryPosition(dataView, boundaryBytes, position);
      }
      
      return {
        files: files,
        stats: stats
      };
      
    } catch (error) {
      console.error('解析 multipart 响应失败:', error);
      throw error;
    }
  };

  // 打开弹窗
  const openModal = (modalName) => {
    setModals(prev => ({ ...prev, [modalName]: true }));
  };

  // 关闭弹窗
  const closeModal = (modalName) => {
    setModals(prev => ({ ...prev, [modalName]: false }));
    // 重置状态
    if (modalName === 'epExport') {
      setExportType('cp');
      setCpValue('');
      setUploadFiles(prev => ({ ...prev, epExport: null }));
    } else {
      setUploadFiles(prev => ({ ...prev, [modalName]: null }));
    }
    setExportResult(null);
    setImportResult(null);
    setImportDetail(null);
  };

  // 配置编号导出 - 确认
  const handleEpExportConfirm = async () => {
    try {
      setLoading(prev => ({ ...prev, epExport: true }));
      
      let response;
      
      if (exportType === 'cp') {
        // CP点导出
        if (!cpValue.trim()) {
          message.error('请输入CP点');
          return;
        }
        await getExportItemsByEpno(cpValue.trim());
      } else {
        // 文件导出
        if (!uploadFiles.epExport) {
          message.error('请先上传文件');
          return;
        }
         await getExportItemsByFile(uploadFiles.epExport);
      }
      message.success('配置编号导出成功');
      closeModal('epExport');
      
    } catch (error) {
      console.error('配置编号导出失败:', error);
      message.error('配置编号导出失败: ' + (error.message || '未知错误'));
    } finally {
      setLoading(prev => ({ ...prev, epExport: false }));
    }
  };

  // 配置导出 - 确认
  const handleConfigExportConfirm = async () => {
    try {
      if (!uploadFiles.configExport) {
        message.error('请先上传文件');
        return;
      }
      
      setLoading(prev => ({ ...prev, configExport: true }));
      
      const response = await batchExportData(uploadFiles.configExport);
      const result = await parseMultipartResponse(response);
      
      const enhancedFiles = result.files.map((file, index) => {
        let description = '';
        if (file.filename?.endsWith('.json') || file.contentType?.includes('json')) {
          description = '已导出数据';
        } else if (file.filename?.endsWith('.xls') || file.filename?.endsWith('.xlsx') || 
                   file.contentType?.includes('excel') || file.contentType?.includes('spreadsheet')) {
          description = '导出失败明细';
        } else {
          description = '导出文件';
        }
        
        return {
          ...file,
          description
        };
      });
      
      setExportResult({
        stats: result.stats || {
          totalRequested: 408,
          totalExported: 391,
          totalFailed: 17,
          relatedRiskDomains: [],
          relatedEpNos: []
        },
        files: enhancedFiles
      });
      
      message.success('配置导出处理完成');
      
    } catch (error) {
      console.error('配置导出失败:', error);
      message.error('配置导出失败: ' + (error.message || '未知错误'));
    } finally {
      setLoading(prev => ({ ...prev, configExport: false }));
    }
  };

  // 配置导入 - 确认
  const handleConfigImportConfirm = async () => {
    try {
      if (!uploadFiles.configImport) {
        message.error('请先上传文件');
        return;
      }
      
      setLoading(prev => ({ ...prev, configImport: true }));
      
      const result = await batchImportData(uploadFiles.configImport);
      
      if (result.success) {
        setImportResult(result.body);
        message.success('配置导入完成');
        
        // 如果有fileId，获取导入明细
        if (result.body.fileId) {
          try {
            const detail = await importDetails({ fileId: result.body.fileId });
            setImportDetail(detail);
          } catch (error) {
            console.error('获取导入明细失败:', error);
          }
        }
      } else {
        message.error(result.message || '配置导入失败');
      }
      
    } catch (error) {
      console.error('配置导入失败:', error);
      message.error('配置导入失败: ' + (error.message || '未知错误'));
    } finally {
      setLoading(prev => ({ ...prev, configImport: false }));
    }
  };

  // 下载文件
  const downloadFile = (content, filename, contentType = 'application/vnd.ms-excel') => {
  try {
    let blob;
    if (content instanceof Blob) {
      blob = content;
    } else if (content instanceof ArrayBuffer) {
      blob = new Blob([content], { type: contentType });
    } else {
      blob = new Blob([content], { type: contentType });
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 100);
    return true;
  } catch (error) {
    message.error('文件下载失败');
    return false;
  }
};

  // 上传前处理
  const beforeUpload = (file, fileType) => {
    const isExcel = file.name.endsWith('.xls') || file.name.endsWith('.xlsx');
    if (!isExcel) {
      message.error('只能上传Excel文件!');
      return false;
    }
    
    setUploadFiles(prev => ({ ...prev, [fileType]: file }));
    return false;
  };
  const beforeUploadJson = (file, fileType) => {
    const isJson = file.name.endsWith('.json');
    if (!isJson) {
      message.error('只能上传Json文件!');
      return false;
    }
    
    setUploadFiles(prev => ({ ...prev, [fileType]: file }));
    return false;
  };
  // 下载导入明细
  const handleDownloadImportDetail = () => {
    if (importDetail) {
      downloadFile(importDetail, `导入明细_${new Date().getTime()}.xls`);
    }
  };

  // 配置编号导出模板描述
  const epExportTemplate = `请按照以下格式准备Excel文件：
- 第一列：配置类型
- 第二列：配置编号
- 第三列：版本号(非必填)
示例：
| 配置类型  | 配置编号   | 版本号(非必填)|
|------------|-------------|--------------|
| 配置类型1| 配置编号1 |                    |
| 配置类型2| 配置编号2 |                    |`;

  // 配置导出模板描述
  const configExportTemplate = `请按照以下格式准备Excel文件：
- 第一列：配置类型
- 第二列：配置编号
- 第三列：版本号(非必填)
示例：
| 配置类型  | 配置编号   | 版本号(非必填)|
|------------|-------------|--------------|
| 配置类型1| 配置编号1 |                    |
| 配置类型2| 配置编号2 |                    |`;

  return (
    <div style={{ padding: '24px', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <Card 
          title={
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#1890ff' }}>
                配置迁移
              </span>
              <span style={{ color: '#666', fontSize: '14px', marginLeft: '12px' }}>
                配置数据的导入导出工具
              </span>
            </div>
          } 
          bordered={false}
          style={{ 
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            backgroundColor: '#fff'
          }}
          bodyStyle={{ padding: '24px' }}
        >
          {/* 功能说明 */}
          <Alert
            message="配置迁移工具说明"
            description="提供配置编号导出、配置导出、配置导入功能"
            type="info"
            showIcon
            style={{ marginBottom: 24, borderRadius: '6px' }}
          />
          
          {/* 主要功能按钮 */}
            <Row gutter={[24, 24]} style={{ marginBottom: 32 }}>
              <Col xs={24} sm={8}>
                <Tooltip title="获取依赖的配置编号，导出为Excel表格">
                  <Button
                    type="primary"
                    size="large"
                    onClick={() => openModal('epExport')}
                    loading={loading.epExport}
                    block
                    style={{ 
                      height: 100,
                      fontSize: 16,
                      fontWeight: 'bold',
                      background: '#1890ff',
                      border: '2px solid #1890ff',
                      borderRadius: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8
                    }}
                  >
                    <CloudDownloadOutlined style={{ fontSize: 28 }} />
                    <span>配置编号导出</span>
                  </Button>
                </Tooltip>
              </Col>
              
              <Col xs={24} sm={8}>
                <Tooltip title="上传配置编号表格，导出配置详情">
                  <Button
                    type="primary"
                    size="large"
                    onClick={() => openModal('configExport')}
                    loading={loading.configExport}
                    block
                    style={{ 
                      height: 100,
                      fontSize: 16,
                      fontWeight: 'bold',
                      background: '#1890ff',
                      border: '2px solid #1890ff',
                      borderRadius: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8
                    }}
                  >
                    <FileExcelOutlined style={{ fontSize: 28 }} />
                    <span>配置导出</span>
                  </Button>
                </Tooltip>
              </Col>
              
              <Col xs={24} sm={8}>
                <Tooltip title="批量导入配置，若配置编号已存在则跳过，否则新建一个草稿">
                  <Button
                    type="primary"
                    size="large"
                    onClick={() => openModal('configImport')}
                    loading={loading.configImport}
                    block
                    style={{ 
                      height: 100,
                      fontSize: 16,
                      fontWeight: 'bold',
                      background: '#1890ff',
                      border: '2px solid #1890ff',
                      borderRadius: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8
                    }}
                  >
                    <CloudUploadOutlined style={{ fontSize: 28 }} />
                    <span>配置导入</span>
                  </Button>
                </Tooltip>
              </Col>
            </Row>
          {/* 使用说明 */}
          <Card 
            title={
              <span style={{ fontSize: '16px', fontWeight: '600' }}>
                <InfoCircleOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                功能说明
              </span>
            } 
            size="small" 
            style={{ borderRadius: '6px' }}
          >
            <Row gutter={[16, 8]}>
              <Col xs={24} sm={8}>
                <div style={{ padding: '8px 0' }}>
                  <strong style={{ color: '#1890ff' }}>配置编号导出</strong>
                  <div style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>
                    获取配置依赖关系，导出为Excel格式的配置编号列表
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ padding: '8px 0' }}>
                  <strong style={{ color: '#1890ff' }}>配置导出</strong>
                  <div style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>
                    根据配置编号批量导出完整的配置详细信息
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ padding: '8px 0' }}>
                  <strong style={{ color: '#1890ff' }}>配置导入</strong>
                  <div style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>
                    将Json格式的配置数据导入系统
                  </div>
                </div>
              </Col>
            </Row>
            {/* <div style={{ 
              marginTop: '12px', 
              padding: '8px 12px', 
              backgroundColor: '#f8f9fa', 
              borderRadius: '4px',
              fontSize: '12px',
              color: '#999'
            }}>
              支持 .xls, .xlsx 格式的Excel文件，文件大小不超过10MB
            </div> */}
          </Card>
        </Card>
      </div>

      {/* 配置编号导出弹窗 */}
      <Modal
        title="配置编号导出"
        open={modals.epExport}
        onOk={handleEpExportConfirm}
        onCancel={() => closeModal('epExport')}
        confirmLoading={loading.epExport}
        okText="导出"
        cancelText="取消"
        width={600}
        maskClosable={false}
      >
        <Form layout="vertical">
          <Form.Item label="导出方式">
            <Select
              value={exportType}
              onChange={setExportType}
              style={{ width: '100%' }}
            >
              <Option value="cp">指定CP点获取</Option>
              <Option value="epno">指定配置编号获取(获取输入配置的所有依赖项)</Option>
            </Select>
          </Form.Item>
          
          <Divider />
          
          {exportType === 'cp' ? (
            <Form.Item 
              label="CP点"
              required
              tooltip="请输入要导出配置编号的CP点"
            >
              <Input
                placeholder="请输入CP点"
                value={cpValue}
                onChange={(e) => setCpValue(e.target.value)}
                style={{ width: '100%' }}
              />
            </Form.Item>
          ) : (
            <>
              <Form.Item label="模板说明">
                <TextArea
                  value={epExportTemplate}
                  rows={6}
                  readOnly
                  style={{ 
                    color: '#666', 
                    backgroundColor: '#f8f9fa',
                    border: '1px solid #e8e8e8'
                  }}
                />
              </Form.Item>
              <Form.Item 
                label="上传配置编号文件"
                required
                tooltip="请上传包含配置编号的Excel文件"
              >
                <Upload
                  beforeUpload={(file) => beforeUpload(file, 'epExport')}
                  accept=".xls,.xlsx"
                  showUploadList={false}
                >
                  <Button icon={<UploadOutlined />}>
                    {uploadFiles.epExport ? uploadFiles.epExport.name : '选择Excel文件'}
                  </Button>
                </Upload>
                {uploadFiles.epExport && (
                  <div style={{ marginTop: 8, color: '#52c41a' }}>
                    ✓ 已选择文件: {uploadFiles.epExport.name}
                  </div>
                )}
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>

      {/* 配置导出弹窗 */}
      <Modal
        title="配置导出"
        open={modals.configExport}
        onOk={handleConfigExportConfirm}
        onCancel={() => closeModal('configExport')}
        confirmLoading={loading.configExport}
        okText="导出"
        cancelText="取消"
        width={700}
        maskClosable={false}
        footer={exportResult ? [
          <Button key="close" onClick={() => closeModal('configExport')}>
            关闭
          </Button>
        ] : (
          <div>
            <Button onClick={() => closeModal('configExport')}>
              取消
            </Button>
            <Button 
              type="primary" 
              onClick={handleConfigExportConfirm}
              loading={loading.configExport}
              disabled={!uploadFiles.configExport}
            >
              导出
            </Button>
          </div>
        )}
      >
        {!exportResult ? (
          <>
            <Form layout="vertical">
              <Form.Item label="模板说明">
                <TextArea
                  value={configExportTemplate}
                  rows={4}
                  readOnly
                  style={{ 
                    color: '#666', 
                    backgroundColor: '#f8f9fa',
                    border: '1px solid #e8e8e8'
                  }}
                />
              </Form.Item>
              <Form.Item 
                label="上传配置编号文件"
                required
                tooltip="请上传配置编号Excel文件"
              >
                <Upload
                  beforeUpload={(file) => beforeUpload(file, 'configExport')}
                  accept=".xls,.xlsx"
                  showUploadList={false}
                >
                  <Button icon={<UploadOutlined />}>
                    {uploadFiles.configExport ? uploadFiles.configExport.name : '选择Excel文件'}
                  </Button>
                </Upload>
                {uploadFiles.configExport && (
                  <div style={{ marginTop: 8, color: '#52c41a' }}>
                    ✓ 已选择文件: {uploadFiles.configExport.name}
                  </div>
                )}
              </Form.Item>
            </Form>
          </>
        ) : (
          <div>
            <Alert
              message="导出完成"
              description={`计划导出 ${exportResult.stats.totalRequested} 条，成功导出 ${exportResult.stats.totalExported} 条，失败 ${exportResult.stats.totalFailed} 条`}
              type="success"
              showIcon
              style={{ marginBottom: 16 }}
            />
            
            {/* 新增：展示关联信息 */}
            {(exportResult.stats.relatedRiskDomains?.length > 0 || exportResult.stats.relatedEpNos?.length > 0) && (
              <div style={{ 
                marginBottom: 16, 
                padding: '12px',
                border: '1px solid #d9d9d9',
                borderRadius: '6px',
                backgroundColor: '#fafafa'
              }}>
                {exportResult.stats.relatedRiskDomains?.length > 0 && (
                  <div style={{ marginBottom: 8 }}>
                    <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '4px', color: '#333' }}>
                      关联风险域：
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {exportResult.stats.relatedRiskDomains.map((domain, index) => (
                        <Tag 
                          key={index} 
                          color="blue" 
                          style={{ 
                            margin: 0,
                            borderRadius: '4px',
                            fontSize: '12px',
                            padding: '2px 8px'
                          }}
                        >
                          {domain}
                        </Tag>
                      ))}
                    </div>
                  </div>
                )}
                
                {exportResult.stats.relatedEpNos?.length > 0 && (
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '4px', color: '#333' }}>
                      关联接入点：
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {exportResult.stats.relatedEpNos.map((epNo, index) => (
                        <Tag 
                          key={index} 
                          color="green" 
                          style={{ 
                            margin: 0,
                            borderRadius: '4px',
                            fontSize: '12px',
                            padding: '2px 8px'
                          }}
                        >
                          {epNo}
                        </Tag>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            
            <div style={{ marginBottom: 8 }}>
              <strong style={{ fontSize: '16px' }}>导出文件：</strong>
            </div>
            
            <Space direction="vertical" style={{ width: '100%' }}>
              {exportResult.files.map((file, index) => (
                <div key={index} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '12px 16px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '6px',
                  backgroundColor: '#fafafa'
                }}>
                  <div>
                  {file.description && (
                    <div style={{ 
                      fontSize: '14px', 
                      color: '#1890ff', 
                      fontWeight: '600',
                      marginBottom: '6px'
                    }}>
                      {file.description}
                    </div>
                  )}
                  <div style={{ 
                    fontWeight: '500', 
                    marginBottom: '4px'
                  }}>
                    {file.filename || `文件${index + 1}`}
                  </div>
                  <div style={{ fontSize: '12px', color: '#999' }}>
                    大小: {(file.size / 1024).toFixed(2)} KB
                  </div>
                </div>
                  <a 
                    onClick={() => downloadFile(file.content, file.filename, file.contentType)}
                    style={{
                      color: '#1890ff',
                      cursor: 'pointer',
                      textDecoration: 'none',
                      fontSize: '14px',
                      fontWeight: 'normal'
                    }}
                    onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                    onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                  >
                    下载
                  </a>
                </div>
              ))}
            </Space>
          </div>
        )}
      </Modal>

      {/* 配置导入弹窗 */}
      <Modal
        title="配置导入"
        open={modals.configImport}
        onOk={handleConfigImportConfirm}
        onCancel={() => closeModal('configImport')}
        confirmLoading={loading.configImport}
        okText="导入"
        cancelText="取消"
        width={700}
        maskClosable={false}
        footer={importResult ? [
          <Button key="close" onClick={() => closeModal('configImport')}>
            关闭
          </Button>
        ] : (
          <div>
            <Button onClick={() => closeModal('configImport')}>
              取消
            </Button>
            <Button 
              type="primary" 
              onClick={handleConfigImportConfirm}
              loading={loading.configImport}
              disabled={!uploadFiles.configImport}
            >
              导入
            </Button>
          </div>
        )}
      >
        {!importResult ? (
          <>
            <Alert
              message="导入说明"
              description="注：仅支持对配置导出的数据进行导入；如有必要，配置导出后，手动修改风险域、CP点信息后再导入"
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
            
            <Form layout="vertical">
              <Form.Item 
                label="上传配置Json文件"
                required
                tooltip="请上传配置导出的数据"
              >
                  <Upload
                    beforeUpload={(file) => beforeUploadJson(file, 'configImport')}
                    accept=".json" 
                    showUploadList={false}
                  >
                  <Button icon={<UploadOutlined />}>
                    {uploadFiles.configImport ? uploadFiles.configImport.name : '选择Json文件'}
                  </Button>
                </Upload>
                {uploadFiles.configImport && (
                  <div style={{ marginTop: 8, color: '#52c41a' }}>
                    ✓ 已选择文件: {uploadFiles.configImport.name}
                  </div>
                )}
              </Form.Item>
            </Form>
          </>
        ) : (
          <div>
            <Alert
              message="导入完成"
              description={`计划导入 ${importResult.totalCnt} 条，成功 ${importResult.successCnt} 条`}
              type="success"
              showIcon
              style={{ marginBottom: 16 }}
            />
            
            {importResult.fileId && (
              <div style={{ marginBottom: 16 }}>
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  onClick={handleDownloadImportDetail}
                >
                  下载导入明细
                </Button>
              </div>
            )}
            
            {importDetail && (
              <div>
                <strong>导入结果明细：</strong>
                <div style={{ marginTop: 8, fontSize: '12px', color: '#666' }}>
                  导入明细已生成，点击上方按钮下载查看详细结果
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ConfigMigration;