# SmsRequest


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**phone** | **string** |  | [default to undefined]
**templateId** | **string** |  | [optional] [default to undefined]
**template_params** | [**MapString**](MapString.md) |  | [optional] [default to undefined]
**vendor** | **string** | 对应云厂商的枚举 | [optional] [default to undefined]
**bizId** | **string** |  | [optional] [default to undefined]
**retryCount** | **number** |  | [optional] [default to 3]
**finnalContent** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { SmsRequest } from './api';

const instance: SmsRequest = {
    phone,
    templateId,
    template_params,
    vendor,
    bizId,
    retryCount,
    finnalContent,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
