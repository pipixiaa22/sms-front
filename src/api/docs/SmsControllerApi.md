# SmsControllerApi

All URIs are relative to *http://localhost*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**apiSmsDashboardGet**](#apismsdashboardget) | **GET** /api/sms/dashboard | dashboard|
|[**apiSmsIdGet**](#apismsidget) | **GET** /api/sms/{id} | getSmsStatusById|
|[**apiSmsRecordsGet**](#apismsrecordsget) | **GET** /api/sms/records | 获取指定手机号的所有短信及其状态|
|[**apiSmsRecordsPhoneNumberGet**](#apismsrecordsphonenumberget) | **GET** /api/sms/records/{phoneNumber} | 根据手机号查询短信记录|
|[**apiSmsRecordsPhoneNumberStatusGet**](#apismsrecordsphonenumberstatusget) | **GET** /api/sms/records/{phoneNumber}/{status} | 获取指定手机号的特定状态短信|
|[**apiSmsRecordsPost**](#apismsrecordspost) | **POST** /api/sms/records | querySmsRecords|
|[**apiSmsSendCodePost**](#apismssendcodepost) | **POST** /api/sms/send-code | 发送验证码|
|[**apiSmsSendPost**](#apismssendpost) | **POST** /api/sms/send | 发送验证码|
|[**apiSmsSendTemplatePost**](#apismssendtemplatepost) | **POST** /api/sms/send-template | 发送模板短信|
|[**apiSmsTemplatesGet**](#apismstemplatesget) | **GET** /api/sms/templates | getTemplateList|
|[**apiSmsTemplatesPost**](#apismstemplatespost) | **POST** /api/sms/templates | getTemplateList|
|[**apiSmsVerifyCodePost**](#apismsverifycodepost) | **POST** /api/sms/verify-code | 验证验证码|

# **apiSmsDashboardGet**
> ResponseResultDashboardStats apiSmsDashboardGet()



### Example

```typescript
import {
    SmsControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SmsControllerApi(configuration);

const { status, data } = await apiInstance.apiSmsDashboardGet();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**ResponseResultDashboardStats**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **apiSmsIdGet**
> ResponseResultSmsRecord apiSmsIdGet()



### Example

```typescript
import {
    SmsControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SmsControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.apiSmsIdGet(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**number**] |  | defaults to undefined|


### Return type

**ResponseResultSmsRecord**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **apiSmsRecordsGet**
> ResponseResultListSmsRecord apiSmsRecordsGet()



### Example

```typescript
import {
    SmsControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SmsControllerApi(configuration);

let phoneNumber: string; //手机号 (default to undefined)

const { status, data } = await apiInstance.apiSmsRecordsGet(
    phoneNumber
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **phoneNumber** | [**string**] | 手机号 | defaults to undefined|


### Return type

**ResponseResultListSmsRecord**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **apiSmsRecordsPhoneNumberGet**
> ResponseResultPageSmsRecord apiSmsRecordsPhoneNumberGet()



### Example

```typescript
import {
    SmsControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SmsControllerApi(configuration);

let phoneNumber: string; //手机号 (default to undefined)
let pageNum: number; //页码 (default to undefined)
let pageSize: number; //每页大小 (default to undefined)

const { status, data } = await apiInstance.apiSmsRecordsPhoneNumberGet(
    phoneNumber,
    pageNum,
    pageSize
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **phoneNumber** | [**string**] | 手机号 | defaults to undefined|
| **pageNum** | [**number**] | 页码 | defaults to undefined|
| **pageSize** | [**number**] | 每页大小 | defaults to undefined|


### Return type

**ResponseResultPageSmsRecord**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **apiSmsRecordsPhoneNumberStatusGet**
> ResponseResultListSmsRecord apiSmsRecordsPhoneNumberStatusGet()



### Example

```typescript
import {
    SmsControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SmsControllerApi(configuration);

let phoneNumber: string; //手机号 (default to undefined)
let status: string; //短信状态 SUBMITTED :已提交（发送请求已提交到短信平台） SENDING :发送中 SUCCESS :发送成功 FAILED :发送失败 DELIVERED :已接收（用户已接收到短信） (default to undefined)

const { status, data } = await apiInstance.apiSmsRecordsPhoneNumberStatusGet(
    phoneNumber,
    status
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **phoneNumber** | [**string**] | 手机号 | defaults to undefined|
| **status** | [**string**] | 短信状态 SUBMITTED :已提交（发送请求已提交到短信平台） SENDING :发送中 SUCCESS :发送成功 FAILED :发送失败 DELIVERED :已接收（用户已接收到短信） | defaults to undefined|


### Return type

**ResponseResultListSmsRecord**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **apiSmsRecordsPost**
> ResponseResultPageSmsRecord apiSmsRecordsPost()



### Example

```typescript
import {
    SmsControllerApi,
    Configuration,
    SmsQueryRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new SmsControllerApi(configuration);

let smsQueryRequest: SmsQueryRequest; // (optional)

const { status, data } = await apiInstance.apiSmsRecordsPost(
    smsQueryRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **smsQueryRequest** | **SmsQueryRequest**|  | |


### Return type

**ResponseResultPageSmsRecord**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **apiSmsSendCodePost**
> ResponseResultString apiSmsSendCodePost()



### Example

```typescript
import {
    SmsControllerApi,
    Configuration,
    SmsInitRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new SmsControllerApi(configuration);

let smsInitRequest: SmsInitRequest; // (optional)

const { status, data } = await apiInstance.apiSmsSendCodePost(
    smsInitRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **smsInitRequest** | **SmsInitRequest**|  | |


### Return type

**ResponseResultString**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **apiSmsSendPost**
> ResponseResultString apiSmsSendPost()



### Example

```typescript
import {
    SmsControllerApi,
    Configuration,
    SmsInitRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new SmsControllerApi(configuration);

let smsInitRequest: SmsInitRequest; // (optional)

const { status, data } = await apiInstance.apiSmsSendPost(
    smsInitRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **smsInitRequest** | **SmsInitRequest**|  | |


### Return type

**ResponseResultString**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **apiSmsSendTemplatePost**
> ResponseResultBoolean apiSmsSendTemplatePost()



### Example

```typescript
import {
    SmsControllerApi,
    Configuration,
    SmsRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new SmsControllerApi(configuration);

let smsRequest: SmsRequest; // (optional)

const { status, data } = await apiInstance.apiSmsSendTemplatePost(
    smsRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **smsRequest** | **SmsRequest**|  | |


### Return type

**ResponseResultBoolean**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **apiSmsTemplatesGet**
> ResponseResultTemplateResponse apiSmsTemplatesGet()



### Example

```typescript
import {
    SmsControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SmsControllerApi(configuration);

const { status, data } = await apiInstance.apiSmsTemplatesGet();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**ResponseResultTemplateResponse**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **apiSmsTemplatesPost**
> ResponseResultListSmsTemplateDto apiSmsTemplatesPost()



### Example

```typescript
import {
    SmsControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new SmsControllerApi(configuration);

const { status, data } = await apiInstance.apiSmsTemplatesPost();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**ResponseResultListSmsTemplateDto**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **apiSmsVerifyCodePost**
> ResponseResultBoolean apiSmsVerifyCodePost()



### Example

```typescript
import {
    SmsControllerApi,
    Configuration,
    SmsVerifyRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new SmsControllerApi(configuration);

let smsVerifyRequest: SmsVerifyRequest; // (optional)

const { status, data } = await apiInstance.apiSmsVerifyCodePost(
    smsVerifyRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **smsVerifyRequest** | **SmsVerifyRequest**|  | |


### Return type

**ResponseResultBoolean**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

