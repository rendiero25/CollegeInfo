# CSV Upload Enhancement - Major Programs Support

## Overview
The CSV Upload functionality has been enhanced to support the new `majorPrograms` field that was added to the UniversityModal. This allows administrators to bulk upload universities with detailed major information including specific program offerings for each major.

## Changes Made

### 1. Enhanced CSV Sample File (CSVUniversity.txt)
- Updated with comprehensive examples including `majorPrograms` field
- Shows proper JSON structure for majors with all supported fields
- Includes examples from different regions and universities

### 2. Enhanced CSV Processing (CSVUploader.jsx)
- Added explicit validation and processing for `majorPrograms` field
- Automatic conversion of string to array format for `majorPrograms`
- Validation of program types against valid options
- Enhanced error reporting for major-related issues

### 3. Validation Enhancements
- Validates `majorPrograms` is an array or comma-separated string
- Validates program types against valid options: Bachelor, Master, PhD, Certificate, Diploma
- Provides detailed error messages for invalid data

## Major JSON Structure with majorPrograms

```json
{
  "majorName": "Computer Science",
  "majorRanking": 1,
  "majorRequirements": [
    {
      "type": "GPA",
      "value": "3.8", 
      "subItem": "Minimum"
    }
  ],
  "majorUrl": "https://university.edu/cs",
  "majorCategory": "Technology",
  "majorDescription": "World-class computer science program",
  "majorTuitionFee": "$58,000/year",
  "majorPrograms": ["Bachelor", "Master", "PhD"]
}
```

## CSV Format Example

```csv
name,country,region,majors,programs,ranking,tuitionFee,description,image,webAddress
"Harvard University","United States","North America","[{""majorName"":""Computer Science"",""majorRanking"":1,""majorPrograms"":[""Bachelor"",""Master"",""PhD""]}]","Bachelor,Master,PhD",1,58000,"Prestigious university","logo.png","https://harvard.edu"
```

**Important**: In CSV files, use double quotes (`""`) to escape quotes within JSON strings, NOT backslashes (`\`).

## Supported Program Types
- Bachelor
- Master  
- PhD
- Certificate
- Diploma

## Benefits
1. **Bulk Import**: Upload multiple universities with detailed major program information
2. **Data Consistency**: Ensures program types match system standards
3. **Validation**: Comprehensive validation prevents data errors
4. **Flexibility**: Supports both array and comma-separated string formats

## Usage Instructions
1. Download the sample CSV file from the CSV upload modal
2. Use the provided format with proper JSON structure for majors
3. Include `majorPrograms` array within each major object
4. Upload the CSV file through ManageUniversities interface
5. System will validate and process all major program data

## Error Handling
- Invalid program types are reported with specific error messages
- JSON parsing errors provide detailed feedback
- Row-level validation ensures data integrity
- Automatic conversion attempts for common format issues
