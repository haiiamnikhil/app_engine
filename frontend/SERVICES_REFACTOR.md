# Services Refactored to Use API Constants

All 9 frontend services have been refactored to use:

1. Centralized API constants from `@constants/api.constants`
2. The `apiClient` utility from `@utils/api`

## Refactored Services

### ✅ authService.ts

- Uses `AUTH_ENDPOINTS` constants
- Removed hardcoded URLs
- Using apiClient for: login, register, updateProfile, getProfile

### ✅ appService.ts

- Uses `APP_ENDPOINTS` constants
- Removed hardcoded URLs
- Using apiClient for: getApplications, createApplication, deleteApplication, shareApplication

### ✅ versionService.ts

- Uses `APP_ENDPOINTS` constants
- Removed hardcoded URLs
- Using apiClient for: getVersions, uploadVersion, deleteVersion, getFiles, getFileContent
- Added downloadVersion helper

### ✅ docService.ts

- Uses `APP_ENDPOINTS` constants
- Removed hardcoded URLs
- Using apiClient for: getDocumentation, saveDocumentation, getAppDocumentation, updateAppDocumentation

### ✅ emailService.ts

- Uses `EMAIL_ENDPOINTS` constants
- Removed hardcoded URLs
- Using apiClient for: getEmails, sendEmail, updateEmail, deleteEmail

### ✅ notificationService.ts

- Uses `NOTIFICATION_ENDPOINTS` constants
- Removed hardcoded URLs
- Using apiClient for: getNotifications, createNotification, markAsRead, markAllRead, deleteNotification

### ✅ settingsService.ts

- Uses `SETTINGS_ENDPOINTS` constants
- Removed hardcoded URLs
- Using apiClient for: getApiKeys, createApiKey, deleteApiKey, getNotificationPreferences, updateNotificationPreferences

### ✅ statsService.ts

- Uses `STATS_ENDPOINTS` constants
- Removed hardcoded URLs
- Using apiClient for: getUserStats

### ✅ enquiryService.ts

- Uses `ENQUIRY_ENDPOINTS` constants
- Removed hardcoded URLs
- Using apiClient for: submitEnquiry, getEnquiries, updateEnquiry

## Benefits

1. **Single Source of Truth**: All API endpoints defined in one place (`api.constants.ts`)
2. **Easier Maintenance**: Change endpoints once, affects all services
3. **Consistent Error Handling**: All requests go through apiClient with standardized error handling
4. **Automatic Authentication**: JWT token automatically added by apiClient
5. **Type Safety**: Using TypeScript generics for response types
6. **Cleaner Code**: Services are now more concise and readable
7. **Path Aliases**: Using `@utils` and `@constants` for cleaner imports

## Example: Before vs After

**Before:**

```typescript
const response = await fetch(`${API_URL}/api/applications`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});
if (!response.ok) {
  const errorData = await response.json();
  throw new Error(errorData.error || "Failed");
}
return response.json();
```

**After:**

```typescript
return apiClient.post<any>(APP_ENDPOINTS.APPLICATIONS, data);
```

✅ **Result**: Consistent, maintainable, and DRY code across all services!
