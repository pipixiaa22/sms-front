# SmsQueryResponseSmsRecord


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**total** | **number** | 总记录数 | [optional] [default to undefined]
**records** | [**Array&lt;SmsRecord&gt;**](SmsRecord.md) | 当前页数据 | [optional] [default to undefined]
**pageNum** | **number** | 页码 | [optional] [default to undefined]
**pageSize** | **number** | 每页大小 | [optional] [default to undefined]

## Example

```typescript
import { SmsQueryResponseSmsRecord } from './api';

const instance: SmsQueryResponseSmsRecord = {
    total,
    records,
    pageNum,
    pageSize,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
