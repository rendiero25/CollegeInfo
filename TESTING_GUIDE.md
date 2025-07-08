# Quick Testing Guide

## Testing the Scholarship-University Synchronization System

Follow these steps to verify that the synchronization system is working properly.

### Prerequisites
1. Make sure the development server is running (`npm run dev`)
2. Open the website in your browser (usually http://localhost:5173)
3. Sign in as an administrator

### Step 1: Access Admin Panel
1. Navigate to `/dashboard-admin`
2. Click on the "Manage Scholarships" tab
3. You should see the scholarship management interface

### Step 2: Validate Current Data
1. Click the **"Validate Data"** button
2. Open browser console (F12 > Console tab)
3. Check for any validation issues
   - If issues are found, they'll be listed in detail
   - If no issues: you'll see "✅ Data integrity check passed"

### Step 3: Run Manual Sync
1. Click the **"Sync Universities"** button
2. Wait for the sync to complete (button shows "Syncing...")
3. Check the status message below the buttons
4. You should see a green success message with sync statistics

### Step 4: Test University Profile Page
1. Go to "Explore Colleges" page (`/explore-colleges`)
2. Click on any university card to view its profile
3. Scroll down to the "Available Scholarships" section
4. Verify that scholarships are displayed properly

### Step 5: Test Adding a New Scholarship
1. Go back to Admin Panel > Manage Scholarships
2. Click **"Add Scholarship"**
3. Fill in the form:
   - Name: "Test Scholarship"
   - Type: "Merit"
   - Country: "USA"
   - Description: "Test scholarship for synchronization"
   - Select at least one university
4. Save the scholarship
5. Go to the selected university's profile page
6. Verify the new scholarship appears in the list

### Step 6: Test Editing a Scholarship
1. From Manage Scholarships, click edit (pencil icon) on the test scholarship
2. Change the name to "Updated Test Scholarship"
3. Add or remove universities
4. Save the changes
5. Check university profile pages to verify:
   - Old name is removed from previous universities
   - New name appears on current universities

### Step 7: Test Deleting a Scholarship
1. From Manage Scholarships, click delete (trash icon) on the test scholarship
2. Confirm deletion (click delete button twice)
3. Check university profile pages to verify the scholarship is removed

### Step 8: Browser Console Testing (Development Only)
Open browser console and run these commands:

```javascript
// Test full synchronization
await window.testSync()

// Test adding a scholarship to a specific university
// (Replace 'your-university-id' with an actual university ID)
await window.testAddScholarship('your-university-id', 'Console Test Scholarship')

// Test removing a scholarship from a university
await window.testRemoveScholarship('your-university-id', 'Console Test Scholarship')

// Validate data integrity
await window.SyncService.validateDataIntegrity()
```

### Expected Results

#### ✅ Success Indicators
- No console errors during operations
- Green success messages in the UI
- Scholarships appear/disappear correctly on university profiles
- Sync operations complete without issues
- Validation shows no or minimal issues

#### ❌ Potential Issues
- Red error messages in the UI
- Console errors during sync operations
- Scholarships not appearing on university profiles
- Validation showing many integrity issues

### Troubleshooting

If you encounter issues:

1. **Check Console Errors**: Look for detailed error messages in browser console
2. **Run Validation**: Use the "Validate Data" button to identify specific issues
3. **Manual Sync**: Try running "Sync Universities" to fix synchronization issues
4. **Check Network**: Ensure stable internet connection for Firebase operations
5. **Refresh Page**: Sometimes a page refresh helps load updated data

### What to Report

If testing reveals issues, please report:
1. Steps that led to the issue
2. Console error messages (copy the full error)
3. Screenshots of unexpected behavior
4. Browser and version being used
5. Any validation results showing data integrity issues

This testing should verify that the entire scholarship-university synchronization system is working correctly!
