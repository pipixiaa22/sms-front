# VisualControllerApi

All URIs are relative to *http://localhost*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**visualCommonPost**](#visualcommonpost) | **POST** /visual/common | getCommonVisual|

# **visualCommonPost**
> ResponseResultString visualCommonPost()



### Example

```typescript
import {
    VisualControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new VisualControllerApi(configuration);

const { status, data } = await apiInstance.visualCommonPost();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**ResponseResultString**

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

