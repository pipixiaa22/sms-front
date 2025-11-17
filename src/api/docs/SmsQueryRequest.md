# SmsQueryRequest


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**phoneNumber** | **string** | 手机号码 | [optional] [default to undefined]
**userId** | **number** | 用户id | [optional] [default to undefined]
**pageNum** | **number** | 页码，默认为1 | [optional] [default to 1]
**pageSize** | **number** | 每页大小，默认为10 | [optional] [default to 10]

## Example

```typescript
import { SmsQueryRequest } from './api';

const instance: SmsQueryRequest = {
    phoneNumber,
    userId,
    pageNum,
    pageSize,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
