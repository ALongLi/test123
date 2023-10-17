import React, { useState } from 'react'
import { Input, Tooltip, Radio, Select } from 'antd'
import { CheckOutlined, CloseOutlined } from '@ant-design/icons'
const { Option } = Select
export default function TreeNodeNormalEditing({
  onNodeNameChange,
  editValueInputVisible,
  treeData,
  onNodeValueChange,
  editConfirm,
  editCancel,
  show,
  lang,
}) {
  const [optionList, setOptionList] = useState([])
  const handleSearch = async (val) => {
    console.log(val)
  }
  return show ? (
    <>
      <span>
        {treeData.valueEditable ? (
          <Input
            className="normal-text"
            disabled={!treeData.nameEditable}
            size="small"
            onChange={onNodeNameChange}
            defaultValue={treeData.nodeName}
          />
        ) : (
          // <span>{treeData.nodeName}</span>
          <Select
            showSearch
            defaultValue={treeData.nodeName}
            placeholder={'关键词属性模糊搜索'}
            showArrow={false}
            filterOption={false}
            onSearch={handleSearch}
            onChange={onNodeNameChange}
            style={{
              width: '200px',
            }}
            notFoundContent={null}></Select>
        )}
      </span>
      {treeData.valueEditable && <span>：</span>}
      {editValueInputVisible && (
        <span>
          {treeData.nodeName.indexOf('是否') !== -1 ? (
            <Radio.Group
              onChange={onNodeValueChange}
              defaultValue={treeData.nodeValue}
              disabled={!treeData.valueEditable}>
              <Radio value={'是'}>是</Radio>
              <Radio value={'否'}>否</Radio>
            </Radio.Group>
          ) : (
            <Input
              className="normal-text"
              size="small"
              disabled={!treeData.valueEditable}
              onChange={onNodeValueChange}
              defaultValue={treeData.nodeValue}
            />
          )}
        </span>
      )}
      <span>
        <span className="editable-tree-edit-confirm successColor">
          <Tooltip title={lang.confirm}>
            <CheckOutlined onClick={editConfirm} />
          </Tooltip>
        </span>
        {treeData.valueEditable && (
          <span className="editable-tree-edit-cancel warningColor">
            <Tooltip title={lang.cancel}>
              <CloseOutlined onClick={editCancel} />
            </Tooltip>
          </span>
        )}
      </span>
    </>
  ) : null
}
