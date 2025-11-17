# SmsTemplateDto


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **number** | 主键 | [optional] [default to undefined]
**content** | **string** | 模板内容（含占位符，如“您的验证码是${code}”） | [optional] [default to undefined]
**name** | **string** | 模板名称（用于前端展示） | [optional] [default to undefined]
**createAt** | **string** | 创建时间 | [optional] [default to undefined]
**updateAt** | **string** | 更新时间 | [optional] [default to undefined]
**variables** | **Array&lt;string&gt;** | 占位符 | [optional] [default to undefined]

## Example

```typescript
import { SmsTemplateDto } from './api';

const instance: SmsTemplateDto = {
    id,
    content,
    name,
    createAt,
    updateAt,
    variables,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
